// Main Building (r7256249): entrance block, two-storey ranges around five courts, three-storey spine, Department of Architecture and Planning.
import {site} from '../core/kit.js';
import {shell} from './mb_shell.js';
import {front} from './mb_front.js';
import {studio} from './mb_studio.js';
export default async function build(W){const b=site('r7256249'),y=b.base,A={};W.claim('r7256249');
  shell(W,y);front(W,y,A);studio(W,y,A);
  W.anchor('foyer',A.foyer);W.anchor('studio.tables',A['studio.tables']);
  const H=['https://www.manit.ac.in/history'];
  (W.noTrees||(W.noTrees=[])).push([28.5,-49.5,8],[28.5,-34,6]); // the red wall beside the porch stays in view
  W.addPlace({id:'mainbuilding',name:'Main Building',cat:'academic',pos:[9,-39.5],face:Math.PI/2,r:55,text:'The administrative heart of the institute. A tall cream block with a jaali window and arched lettering stands in front of long red and cream ranges that wrap around five courts.',facts:[['In use since','1963-64'],['Foundation stone','23 April 1961'],['Inside','Reception, sections, bank, departments']],src:H});
  W.addPlace({id:'architecture',name:'Department of Architecture and Planning',cat:'academic',pos:[95,-109],face:Math.PI,r:32,text:'The design studios sit in the north range of the Main Building. Walk in: there are drafting tables, a jury wall full of sheets and a construction yard outside.',facts:[['Started','1963, with 15 seats'],['Programmes','B.Arch, B.Plan, M.Plan']],src:['https://www.manit.ac.in/architecture-planning']});
  W.addPlace({id:'redcourt',name:'Red courts',cat:'academic',pos:[150,-62],face:Math.PI/2,r:30,text:'Two inner courts of the Main Building are paved in red. One has a stage under a blue sheet roof and yellow lines like a play court, the other a grid of diamonds around a tree.'});
  W.addPlace({id:'postoffice',name:'Post office and bank',cat:'service',pos:[42.5,-139.6],face:-.33,r:30,text:'The campus post office and a bank branch sit at the north-west corner of the Main Building.',facts:[['PIN code','462003'],['Post office hours','9:30 to 5 on weekdays']],src:['https://www.manit.ac.in/content/post-office']});
  W.addAct({id:'visit-studio',title:'Sit in on a design studio',sub:'Department of Architecture and Planning',pos:[94,-113],face:Math.PI});
  W.addAct({id:'visit-foyer',title:'Walk through the Main Building',sub:'Foyer, stair behind the jaali, first court',pos:[17,-39.4],face:Math.PI/2})}
