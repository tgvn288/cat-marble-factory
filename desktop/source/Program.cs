using System;
using System.IO;
using System.Reflection;
using System.Text;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("猫猫弹珠厂")]
[assembly: AssemblyDescription("猫猫弹珠厂 · 金标传承")]
[assembly: AssemblyProduct("猫猫弹珠厂")]



namespace CatMarble {
    internal static class Program {
        public const string Title = "猫猫弹珠厂";
        public static readonly string Root = AppDomain.CurrentDomain.BaseDirectory;
        public static string Runtime {get {return Distribution.Runtime;}}
        public static readonly string UserRoot = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CatMarbleFactory");
        public static bool Preview { get; private set; }
        public static string Home { get { return Preview ? Path.Combine(Root,"Preview","Profile") : UserRoot; } }
        public static string Report { get { return Path.Combine(Root,"Preview","launch.txt"); } }
        public static int ExitCode;
        public static void Record(string line) {
            if (Preview) {
                Directory.CreateDirectory(Path.GetDirectoryName(Report));
                File.AppendAllText(Report, DateTime.Now.ToString("T")+"  "+line+Environment.NewLine, Encoding.UTF8);
            }
        }
        private static Assembly FromRuntime(object sender, ResolveEventArgs args) {
            string id = new AssemblyName(args.Name).Name;
            if (id != "Microsoft.Web.WebView2.Core" && id != "Microsoft.Web.WebView2.WinForms") return null;
            string file = Path.Combine(Runtime, id+".dll");
            return File.Exists(file) ? Assembly.LoadFrom(file) : null;
        }
        public static void Fail(string msg) {
            ExitCode=1;
            if (Preview) { Record("启动失败 "+msg); return; }
            MessageBox.Show(msg, Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
        [STAThread]
        private static int Main(string[] args) {
            Preview = args.Length==1 && args[0]=="--local-preview";
            AppDomain.CurrentDomain.AssemblyResolve+=FromRuntime;
            bool first;
            using (Mutex single = new Mutex(true, Preview ? @"Local\CatMarbleFactory.Preview" : @"Local\CatMarbleFactory.Desktop",out first)) {
                if(!first) {
                    if(!Preview) MessageBox.Show("游戏已在运行，请切换到已打开的游戏窗口。", Title);
                    return 2;
                }
                try {
                    Directory.CreateDirectory(Home);
                    if(Preview) {
                        Directory.CreateDirectory(Path.GetDirectoryName(Report));
                        File.WriteAllText(Report,"独立预览，仅使用临时存档。"+Environment.NewLine,Encoding.UTF8);
                    }
                    Distribution.Prepare();
                    Application.EnableVisualStyles();
                    Application.SetCompatibleTextRenderingDefault(false);
                    Run();
                } catch(Exception e) {
                    Fail("无法载入桌面组件。请确认游戏文件完整，且当前用户有权写入本机存档目录。\r\n\r\n"+e.GetBaseException().Message);
                }
            }
            return ExitCode;
        }
        private static void Run() {
            using(GameWindow window = new GameWindow()) Application.Run(window);
        }
    }
}
