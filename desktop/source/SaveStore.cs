using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using System.Web.Script.Serialization;

namespace CatMarble {
    internal sealed class SaveStore {
        public const int MaxBytes = 1024*1024;
        public readonly string Folder = Path.Combine(Program.Home,"Saves");
        readonly UTF8Encoding utf8 = new UTF8Encoding(false,true);
        readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength=40*MaxBytes, RecursionLimit=96 };
        public int Active { get; private set; }
        public SaveStore() { Directory.CreateDirectory(Folder); }
        string PathOf(int index,string part) {
            if(index<1 || index>3)throw new ArgumentOutOfRangeException("index");
            return Path.Combine(Folder,"slot-"+index.ToString("00")+part+".json");
        }
        public string ReadUserFile(string path){
            var file=new FileInfo(path);
            if(!file.Exists||file.Length<1||file.Length>MaxBytes)throw new InvalidDataException("请选择小于 1 MB 的游戏 JSON 存档。");
            return File.ReadAllText(path,utf8);
        }
        string Read(int index,string part){
            string path=PathOf(index,part);
            if(!File.Exists(path))return "";
            try {return ReadUserFile(path);}catch {return "!invalid";}
        }
        public string Catalog(){
            var result=new List<object>();
            for(int i=1;i<=3;i++){
                result.Add(new {
                    current=Read(i,""),
                    history=File.Exists(PathOf(i,".previous")) || File.Exists(PathOf(i,".checkpoint")) || File.Exists(PathOf(i,".before-import"))
                });
            }
            int last=1;
            try { int n=int.Parse(File.ReadAllText(Path.Combine(Folder,"active.txt"))); if(n>=1&&n<=3)last=n;}catch{}
            return json.Serialize(new {slots=result,last=last});
        }
        public string History(int index){
            return json.Serialize(new {
                index=index, previous=Read(index,".previous"),
                checkpoint=Read(index,".checkpoint"), before=Read(index,".before-import")
            });
        }
        public void Select(int index) {
            if(index<1||index>3)throw new ArgumentOutOfRangeException("index");
            Active=index;
            string last=Read(index,"");
            if(Valid(last))Write(PathOf(index,".checkpoint"),last,null);
            File.WriteAllText(Path.Combine(Folder,"active.txt"),index.ToString(),utf8);
        }
        bool Valid(string text) {
            if (string.IsNullOrWhiteSpace(text)||text.Length>MaxBytes||utf8.GetByteCount(text)>MaxBytes)return false;
            try{
                var data=json.DeserializeObject(text) as Dictionary<string,object>;
                return data!=null && data.ContainsKey("version") && data.ContainsKey("money") && data.ContainsKey("prefs")
                    && data.ContainsKey("stage") && data.ContainsKey("levels") && data.ContainsKey("production");
            }catch{return false;}
        }
        void Write(string dest,string content,string backup) {
            string tmp=dest+".pending";
            using (FileStream file=new FileStream(tmp, FileMode.Create,FileAccess.Write,FileShare.None,4096,FileOptions.WriteThrough)) {
                byte[] bytes=utf8.GetBytes(content);
                file.Write(bytes,0,bytes.Length);
                file.Flush(true);
            }
            if(File.Exists(dest))File.Replace(tmp,dest,backup,true);
            else File.Move(tmp,dest);
        }
        public void Save(string text,bool beforeImport=false) {
            if(Active==0)throw new InvalidOperationException("请先选择一个存档位。");
            if(!Valid(text))throw new InvalidDataException("进度未写入，原存档已保留。");
            string prev=Read(Active,"");
            if(prev==text)return;
            bool intact=Valid(prev);
            if(beforeImport&&intact)Write(PathOf(Active,".before-import"),prev,null);
            Write(PathOf(Active,""),text,intact?PathOf(Active,".previous"):null);
        }
    }
}
