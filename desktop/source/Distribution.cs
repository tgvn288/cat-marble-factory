using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Security.Cryptography;

namespace CatMarble {
    // Content remains in the executable. Only the WebView2 interop libraries
    // and their original notices require disk paths for the native loader.
    internal static class Distribution {
        public static string Runtime {get;private set;}
        static readonly string[] libs={
            "WebView2Loader.dll","Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","NOTICE.txt","LICENSE.txt","CatMarbleFactory-LICENSE.txt"
        };

        static Stream Embedded(string name) {
            Stream input=Assembly.GetExecutingAssembly().GetManifestResourceStream("Game."+name);
            if(input==null)throw new InvalidDataException("游戏包不完整，缺少 "+name);
            return input;
        }
        static bool Matches(string file,byte[] bytes){
            var info=new FileInfo(file);
            if(!info.Exists || info.Length!=bytes.Length)return false;
            using(var input=File.OpenRead(file))
            using(var sha=SHA256.Create()){
                return sha.ComputeHash(input).SequenceEqual(sha.ComputeHash(bytes));
            }
        }
        public static void Prepare() {
#if SINGLE_FILE
            Runtime=Path.Combine(Program.Home,"Components",BuildInfo.Bridge);
            Directory.CreateDirectory(Runtime);
            foreach(string name in libs) {
                string file=Path.Combine(Runtime,name);
                byte[] data;
                using(Stream input=Embedded(name))
                using(var buffer=new MemoryStream()){
                    input.CopyTo(buffer);
                    data=buffer.ToArray();
                }
                if(Matches(file,data))continue;
                string tmp=file+".writing";
                File.WriteAllBytes(tmp,data);
                if(File.Exists(file))File.Replace(tmp,file,null,true);
                else File.Move(tmp,file);
                if(!Matches(file,data))throw new InvalidDataException("未能完整写入 "+name);
            }
            Program.Record("单文件发行版 · 内置数据包");
#else
            Runtime=Path.Combine(Program.Root,"Runtime");
            foreach(string name in libs)if(!File.Exists(Path.Combine(Runtime,name)))throw new FileNotFoundException("找不到 Runtime\\"+name);
            Program.Record("分包开发版");
#endif
        }
        public static Stream GetArchive(string filename){
#if SINGLE_FILE
            return Embedded(filename);
#else
            return File.OpenRead(Path.Combine(Program.Root,"Data",filename));
#endif
        }
    }
}
