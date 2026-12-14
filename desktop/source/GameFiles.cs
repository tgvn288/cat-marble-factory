using System;
using System.IO;
using System.Collections.Generic;
using System.IO.Compression;
using System.Text;

namespace CatMarble {
    // The handbook stays compressed until requested. Gameplay loads only the three core archives.
    internal sealed class GameFiles {
        public const string Origin = "https://marble.localhost/";
        public const string Start = Origin+"play.html";
        readonly Dictionary<string,byte[]> entries = new Dictionary<string,byte[]>(StringComparer.Ordinal);
        int bytes;
        public GameFiles() {
            foreach (string file in new[]{"Factory.pak","Studio.pak","Expedition.pak"}) {
                using (var data=Distribution.GetArchive(file))
                
                using (var zip=new ZipArchive(data,ZipArchiveMode.Read)) {
                    foreach (var item in zip.Entries) {
                        if (item.Length==0 || item.Name.Length==0) continue;
                        if(item.Length>16*1024*1024 || item.Length+bytes>160*1024*1024) throw new InvalidDataException("游戏资源包超出预期大小。");
                        using (var input=item.Open())
                        using (var memory=new MemoryStream((int)item.Length)){
                            input.CopyTo(memory);
                            if(memory.Length!=item.Length)throw new InvalidDataException("游戏资源包内容不完整。");
                            entries.Add("/"+item.FullName, memory.GetBuffer());
                            bytes+=(int)item.Length;
                        }
                    }
                }
            }
            if(!entries.ContainsKey("/play.html") || !entries.ContainsKey("/scripts/game.js") || !entries.ContainsKey("/scripts/screens.js") || !entries.ContainsKey("/assets/art.json"))
                throw new InvalidDataException("未能找到游戏入口。");
            Program.Record("已装载 "+entries.Count+" 个本地文件，合计 "+bytes+" 字节。");
        }
        static byte[] ReadPage(string path) {
            using (var data=Distribution.GetArchive("Handbook.pak"))
            using (var zip=new ZipArchive(data,ZipArchiveMode.Read)) {
                var page=zip.GetEntry(path.Substring(1));
                if(page==null || page.Length<=0 || page.Length>4*1024*1024)return null;
                using(var input=page.Open())
                using(var memory=new MemoryStream((int)page.Length)){
                    input.CopyTo(memory);
                    return memory.Length==page.Length?memory.GetBuffer():null;
                }
            }
        }
        public bool Read(string address,out Stream data,out string mime) {
            data=null; mime=null;
            if(!address.StartsWith(Origin,StringComparison.Ordinal))return false;
            Uri uri;
            if(!Uri.TryCreate(address,UriKind.Absolute,out uri))return false;
            string path=Uri.UnescapeDataString(uri.AbsolutePath);
            byte[] blob;
            if(path.StartsWith("/manual/",StringComparison.Ordinal)){
                try { blob=ReadPage(path); }
                catch(IOException){return false;}
                catch(InvalidDataException){return false;}
                if(blob==null)return false;
            }else if(!entries.TryGetValue(path,out blob))return false;
            switch(Path.GetExtension(path)) {
            case ".html": mime="text/html; charset=utf-8"; break;
            case ".js": mime="text/javascript; charset=utf-8"; break;
            case ".css": mime="text/css; charset=utf-8"; break;
            case ".json": mime="application/json; charset=utf-8"; break;
            case ".png": mime="image/png"; break;
            default: return false;
            }
            data=new MemoryStream(blob,false);
            return true;
        }
    }
}
