const fs=require('fs'),path=require('path'),vm=require('vm');
const {createCanvas,loadImage}=require(process.env.CANVAS_LIB||'@napi-rs/canvas');
const folder=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(folder,name),'utf8');
async function resources(){
 let images={};const dir=path.join(folder,'art');
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.png')))images[name.slice(0,-4)]=await loadImage(path.join(dir,name));
 const icons=JSON.parse(read('art/icons.json'));
 return {images,icons};
}
function save(a,title,scale=1){
 const out=createCanvas(Math.round(a.width*scale),Math.round(a.height*scale)),ctx=out.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(a,0,0,out.width,out.height);
 fs.writeFileSync(path.resolve(__dirname,title+'.png'),out.toBuffer('image/png'));
}
function moduleOf(name,extra={}){
 const graph=require('../tools/game-source.cjs'),i=graph.files.indexOf(name);
 if(i<0)throw Error('Unlisted module '+name);
 if(!Object.keys(extra).length)return graph.modules()[graph.variables[i]];
 const module={exports:{}};
 vm.runInThisContext('(function(module,'+Object.keys(extra).join(',')+'){'+graph.sources[i]+'\n})')(module,...Object.values(extra));
 return module.exports;
}
async function setup(){
 const {FactoryGame,FactoryPixels,FactoryView,FactoryArcade}=require('../tools/game-source.cjs').modules();
 const {images,icons}=await resources(),canvas=createCanvas(800,450),p=FactoryPixels.create(canvas,images,icons,createCanvas);
 let ui={plot:0,mx:-1,my:-1,modal:null,tab:0,quantity:0,savedFlash:0,banner:null},view;
 const state={...FactoryGame.defaults(),seed:135897};
 const game=new FactoryGame.Game(state,(ev,d)=>view&&view.effect(ev,d));
 game.prefill();
 view=FactoryView.create(game,p,ui);
 const advance=(seconds)=>{
   for(let i=0;i<Math.round(120*seconds);i++){
    game.advance();
    if(i%2===0)view.tickFx(1/60);
   }
 };
 return {game,p,ui,view,FactoryGame,FactoryArcade,advance,shot:(title,n=1,delta=0)=>{view.paint(game.age+delta);save(canvas,title,n)}}
}
module.exports={setup,resources,read,save,createCanvas,moduleOf};
