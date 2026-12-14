using System;
using System.Collections.Generic;
using System.IO;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

namespace CatMarble {
    internal sealed class GameWindow : Form {
        readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength=18*SaveStore.MaxBytes, RecursionLimit=64 };
        readonly WebView2 web = new WebView2();
        readonly SaveStore store = new SaveStore();
        readonly Task<GameFiles> archive;
        Task<string> firstCatalog;
        GameFiles files;
        readonly Queue<Tuple<string,string>> saves=new Queue<Tuple<string,string>>();
        bool writing,selecting;
        readonly Timer timeout = new Timer();
        readonly Timer previewTimer = new Timer();
        readonly Color night = Color.FromArgb(31,23,46);
        readonly Label loading;
        Rectangle oldBounds;
        FormWindowState oldState;
        bool fullscreen,playing,quitting,closeOk;
        int previewRound;
        CoreWebView2 core;
        CoreWebView2Environment env;

        public GameWindow() {
            archive=Task.Run(()=>new GameFiles());
            firstCatalog=Task.Run(()=>store.Catalog());
            Text=Program.Title+"  ·  金标传承";
            BackColor=night;
            Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            AutoScaleMode=AutoScaleMode.None;
            StartPosition=FormStartPosition.CenterScreen;
            var area=Screen.PrimaryScreen.WorkingArea.Size;
            double ratio=Math.Min(2,Math.Min((area.Width-70)/800.0,(area.Height-105)/450.0));
            ratio=Math.Max(.82,ratio);
            ClientSize=new Size((int)(800*ratio),(int)(450*ratio));
            MinimumSize=SizeFromClientSize(new Size(Math.Min(800,ClientSize.Width),Math.Min(450,ClientSize.Height)));
            if(Program.Preview) {
                ClientSize=new Size(1280,720);
                StartPosition=FormStartPosition.Manual;
                ShowInTaskbar=false;
                Location=new Point(-2600,-1500);
                Opacity=0;
            } else RestoreWindow();
            web.DefaultBackgroundColor=night;
            web.Dock=DockStyle.Fill;
            web.AllowExternalDrop=false;
            Controls.Add(web);
            loading=new Label { AutoSize=false, Text="猫猫弹珠厂\r\n\r\n正在打开车站…",Font=new Font("Microsoft YaHei UI",15f,FontStyle.Bold),TextAlign=ContentAlignment.MiddleCenter,ForeColor=Color.FromArgb(255,224,107),BackColor=night,Dock=DockStyle.Fill };
            Controls.Add(loading);loading.BringToFront();
            FormClosing+=End;
            timeout.Interval=4000;
            timeout.Tick+=(sender,e)=>{timeout.Stop();ConfirmClose();};
            Shown+=Start;
        }
        void RestoreWindow(){
            try{
                string[] a=File.ReadAllText(Path.Combine(Program.Home,"window.txt")).Split(',');
                var r=new Rectangle(int.Parse(a[0]),int.Parse(a[1]),int.Parse(a[2]),int.Parse(a[3]));
                if(Screen.AllScreens.Any(s=>Rectangle.Intersect(s.WorkingArea,r).Width>320 && Rectangle.Intersect(s.WorkingArea,r).Height>200)
                        && r.Width<=SystemInformation.VirtualScreen.Width+100 && r.Height<=SystemInformation.VirtualScreen.Height+100) {
                    StartPosition=FormStartPosition.Manual;Bounds=r;
                    if(a[4]=="1")WindowState=FormWindowState.Maximized;
                }
            }catch{}
        }
        void SaveWindow(){
            if(Program.Preview)return;
            try{
                var mode=fullscreen?oldState:WindowState;
                var r=fullscreen?oldBounds:WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
                File.WriteAllText(Path.Combine(Program.Home,"window.txt"),string.Join(",",r.X,r.Y,r.Width,r.Height,mode==FormWindowState.Maximized?1:0));
            }catch{}
        }
        void ToggleScreen(){
            if(!fullscreen){
                var bounds=Screen.FromControl(this).Bounds;
                oldState=WindowState;
                oldBounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
                WindowState=FormWindowState.Normal;
                FormBorderStyle=FormBorderStyle.None;
                Bounds=bounds;
                fullscreen=true;
            }else{
                FormBorderStyle=FormBorderStyle.Sizable;
                Bounds=oldBounds;WindowState=oldState;fullscreen=false;
            }
            web.Focus();
        }
        async void Start(object sender,EventArgs args){
            if(Program.Preview){
                previewTimer.Interval=65000;
                previewTimer.Tick+=(o,e)=>{previewTimer.Stop();Program.Fail("预览未在规定时间内完成。");Finish();};
                previewTimer.Start();
            }
            try{
                CoreWebView2Environment.SetLoaderDllFolderPath(Program.Runtime);
                env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Home,"Renderer"));
                if(IsDisposed)return;
                await web.EnsureCoreWebView2Async(env);
                if(IsDisposed)return;
                files=await archive;
                if(IsDisposed)return;
                core=web.CoreWebView2;
                var settings=core.Settings;
                settings.AreBrowserAcceleratorKeysEnabled=false;
                settings.AreDevToolsEnabled=false;
                settings.AreDefaultContextMenusEnabled=false;
                settings.AreDefaultScriptDialogsEnabled=false;
                settings.IsZoomControlEnabled=false;
                settings.IsStatusBarEnabled=false;
                settings.IsWebMessageEnabled=true;
                settings.AreHostObjectsAllowed=false;
                settings.IsPinchZoomEnabled=false;
                settings.IsSwipeNavigationEnabled=false;
                settings.IsPasswordAutosaveEnabled=false;
                settings.IsGeneralAutofillEnabled=false;
                core.NewWindowRequested+=(o,e)=>e.Handled=true;
                core.DownloadStarting+=(o,e)=>e.Cancel=true;
                core.NavigationStarting+=(o,e)=>e.Cancel=e.Uri!=GameFiles.Start;
                core.PermissionRequested+=(o,e)=>e.State=CoreWebView2PermissionState.Deny;
                core.WebMessageReceived+=OnMessage;
                core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All,CoreWebView2WebResourceRequestSourceKinds.All);
                core.WebResourceRequested+=Resource;
                core.NavigationCompleted+=(o,e)=>{
                    if(e.IsSuccess){loading.Visible=false;web.Focus();}
                    else Crash("本地画面未启动。请确认游戏文件完整。"+e.WebErrorStatus);
                };
                core.ProcessFailed+=(o,e)=>{
                    if(!quitting&&(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                       e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited))
                        Crash("游戏画面中断。重新启动游戏即可从最近的自动存档继续。");
                };
                Program.Record("图形运行时 "+env.BrowserVersionString);
                core.Navigate(GameFiles.Start);
            }catch(Exception e){
                Crash("无法启动 Windows WebView2 运行时。请确认这台电脑已安装 Microsoft Edge WebView2 Runtime。\r\n"+e.GetBaseException().Message);
            }
        }
        void Resource(object sender,CoreWebView2WebResourceRequestedEventArgs e) {
            Stream data;string mime;
            if(files.Read(e.Request.Uri,out data,out mime)) {
                e.Response=env.CreateWebResourceResponse(data,200,"OK",
                    "Content-Type: "+mime+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\n");
            }else{
                if(e.Request.Uri.StartsWith(GameFiles.Origin,StringComparison.Ordinal))Program.Record("资源缺失 "+e.Request.Uri);
                e.Response=env.CreateWebResourceResponse(new MemoryStream(),404,"Unavailable","Content-Type: text/plain");
            }
        }
        void Post(string type,string payload=""){
            if(core!=null&&!IsDisposed)core.PostWebMessageAsJson(json.Serialize(new {type=type,data=payload}));
        }
        void OnMessage(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
            if(e.Source!=GameFiles.Start || IsDisposed || closeOk)return;
            string cmd="";
            try {
                string packet=e.TryGetWebMessageAsString();
                if(string.IsNullOrEmpty(packet)||packet.Length>12*SaveStore.MaxBytes)return;
                int line=packet.IndexOf('\n');
                cmd=line<0?packet:packet.Substring(0,line);
                string body=line<0?"":packet.Substring(line+1);
                switch(cmd){
                case "hello":
                    ShowCatalog();
                    return;
                case "history":
                    int slot;if(!int.TryParse(body,out slot)||slot<1||slot>3)return;
                    if(!playing&&!selecting&&!writing&&!quitting)Post("history",store.History(slot));
                    return;
                case "slot":
                    int n;if(!int.TryParse(body,out n)||n<1||n>3)return;
                    if(playing||selecting||writing||quitting)return;
                    SelectSlot(n);return;

                case "title":
                    if(!playing||writing||quitting||selecting)return;
                    playing=false;Text=Program.Title+"  ·  金标传承";
                    ShowCatalog();
                    return;
                case "save":case "protect":case "end":
                    if(!playing)return;
                    saves.Enqueue(Tuple.Create(cmd,body));
                    if(!writing)WriteQueued();return;

                case "fullscreen":if(!Program.Preview)ToggleScreen();return;
                case "exit":BeginInvoke((Action)Close);return;
                case "export":case "photo":case "import":
                    if(!Program.Preview)BeginInvoke((Action)(()=>FileDialog(cmd,body)));
                    return;
                case "problem":Program.Record("画面异常 "+body.Substring(0,Math.Min(350,body.Length)));return;
                case "ready":Program.Record("画面就绪 "+body);return;
                case "preview-log":if(Program.Preview)Program.Record(body);return;
                case "preview-shot":if(Program.Preview)SaveCapture(body);return;
                case "preview-done":
                    if(Program.Preview){
                        if(!body.StartsWith("OK",StringComparison.Ordinal))Program.ExitCode=1;
                        Program.Record(body);
                        BeginInvoke((Action)Close);
                    }
                    return;
                }
            } catch(Exception ex) {
                Program.Record(cmd+" "+ex.Message);
                if(cmd=="end"){ConfirmClose();return;}
                Post("error","保存失败，原进度已保留。请通过设置导出存档。");
            }
        }
        async void ShowCatalog(){
            try {
                var catalog=firstCatalog??Task.Run(()=>store.Catalog());
                firstCatalog=null;
                string data=await catalog;
                if(IsDisposed||closeOk||quitting)return;
                Post("catalog",data);
                if(Program.Preview)Post("preview",(previewRound++).ToString());
            } catch(Exception ex){
                if(!IsDisposed&&!closeOk)Crash("存档列表读取失败。"+ex.GetBaseException().Message);
            }
        }
        async void SelectSlot(int index){
            selecting=true;
            try {
                await Task.Run(()=>store.Select(index));
                if(IsDisposed||closeOk)return;
                playing=true;Text=Program.Title+"    ·    存档 "+index;
                Post("loaded",index.ToString());
            } catch(Exception ex){
                if(!IsDisposed&&!closeOk){
                    Program.Record("选档 "+ex.Message);
                    Post("error","存档位打开失败，请检查存档目录后重试。");
                }
            } finally {selecting=false;}
        }
        // Enqueue on the UI thread and use only one disk writer. The title
        // transition waits for every acknowledgement, including protected
        // imports. The final snapshot stays behind all previous writes.
        async void WriteQueued(){
            writing=true;
            try {
                while(saves.Count>0&&!IsDisposed&&!closeOk){
                    var work=saves.Dequeue();
                    try {
                        await Task.Run(()=>store.Save(work.Item2,work.Item1=="protect"));
                        if(IsDisposed||closeOk)return;
                        if(work.Item1=="end"){
                            if(quitting){timeout.Stop();BeginInvoke((Action)Finish);}
                            continue;
                        }
                        Post("saved");
                    } catch(Exception ex){
                        if(IsDisposed||closeOk)return;
                        Program.Record(work.Item1+" "+ex.Message);
                        if(work.Item1=="end"){if(quitting)ConfirmClose();}
                        else Post("error","保存失败，原进度已保留。请通过设置导出存档。");
                    }
                }
            } finally {writing=false;}
        }
        void FileDialog(string cmd,string data) {
            try{
                if(cmd=="import"){
                    using(var dlg=new OpenFileDialog { Title="选择《猫猫弹珠厂》存档",Filter="游戏存档 (*.json)|*.json",CheckFileExists=true,Multiselect=false,RestoreDirectory=true }){
                        if(dlg.ShowDialog(this)==DialogResult.OK)Post("import",store.ReadUserFile(dlg.FileName));
                        else Post("cancel");
                    }
                }else{
                    bool photo=cmd=="photo";
                    string ext=photo?"png":"json";
                    string name=(photo?"猫猫弹珠厂-合影-":"猫猫弹珠厂-存档"+store.Active+"-")+DateTime.Now.ToString("yyyyMMdd-HHmmss")+"."+ext;
                    using(var dlg=new SaveFileDialog { Title=photo?"保存猫咪合影":"导出游戏进度",FileName=name,DefaultExt=ext,Filter=photo?"PNG 图片 (*.png)|*.png":"游戏存档 (*.json)|*.json",OverwritePrompt=true,RestoreDirectory=true }){
                        if(dlg.ShowDialog(this)!=DialogResult.OK){Post("cancel");return;}
                        if(photo) {
                            byte[] p=Convert.FromBase64String(data);
                            if(p.Length<16||p[0]!=137||p[1]!=80||p[2]!=78||p[3]!=71)throw new InvalidDataException();
                            File.WriteAllBytes(dlg.FileName,p);
                        }else{
                            if(!data.StartsWith("{")||data.Length>SaveStore.MaxBytes)throw new InvalidDataException();
                            File.WriteAllText(dlg.FileName,data,new UTF8Encoding(false));
                        }
                        Post("notice",photo?"合影已保存":"存档已导出");
                    }
                }
            }catch(Exception ex){Post("file-error","文件操作未完成。"+ex.Message);}
            finally{web.Focus();}
        }
        async void SaveCapture(string name){
            if(!Program.Preview||!new[]{"title","manual","factory","deck","expedition","slots","combat","settings","contract","supply","wardrobe","resume","titan","mill","atelier","millcard","companion","assembly","orders","mill-gear","research","hub","navigation","bigger","wagons","skills","etch","tailor","gilt","styles","star-contract","core","master","work-plans","gold","gold-play","blessings","combine","exchange"}.Contains(name))return;
            try{
                using(var f=File.Create(Path.Combine(Program.Root,"Preview",name+".png"))){
                    await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
                }
                Post("captured",name);
            }catch(Exception ex){Program.Record("截图失败 "+ex.Message);Post("captured","");}
        }
        void End(object sender,FormClosingEventArgs e) {
            if(closeOk||core==null||!playing){SaveWindow();return;}
            e.Cancel=true;
            if(quitting)return;
            quitting=true;timeout.Start();
            try{Post("close");}catch{ConfirmClose();}
        }
        void ConfirmClose() {
            timeout.Stop();
            if(Program.Preview){Program.Fail("未收到存档完成通知。");Finish();return;}
            if(MessageBox.Show(this,"最后一次存档没有完成。仍要退出吗？选择“否”可回到游戏手动导出。",Program.Title,MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)==DialogResult.Yes)Finish();
            else {quitting=false;Post("resume");}
        }
        void Crash(string msg){
            if(IsDisposed||closeOk)return;
            Program.Fail(msg);BeginInvoke((Action)Finish);
        }
        void Finish(){
            if(IsDisposed||closeOk)return;
            closeOk=quitting=true;timeout.Stop();previewTimer.Stop();Close();
        }
        protected override void Dispose(bool disposing){
            if(disposing){timeout.Dispose();previewTimer.Dispose();}
            base.Dispose(disposing);
        }
    }
}
