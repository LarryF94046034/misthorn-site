// What a vehicle is good at, in a word or two each: chips of the garage and the mall, like the tags of the skills (skilltags.js). Only words, no rules.
export const RIDE_TAGS={
 light:{name:'輕便',color:'#b8e08a',desc:'便宜又最早出現，開場就能用來趕路。'},
 swift:{name:'疾速',color:'#7ee0ff',desc:'移動速度特別快，適合支援和追擊。'},
 dash:{name:'衝刺',color:'#ffd06a',desc:'技能會往前衝或讓自己突然加速。'},
 dodge:{name:'閃避',color:'#c8b0ff',desc:'騎乘時很難被瞄準。'},
 heavy:{name:'重裝',color:'#e0a878',desc:'同階裡血量特別高，適合帶頭衝鋒。'},
 ram:{name:'衝撞',color:'#ff9a6a',desc:'撞上敵人就會造成傷害。'},
 cannon:{name:'砲擊',color:'#ff7a6a',desc:'能從遠處攻擊敵人。'},
 fly:{name:'飛行',color:'#a8d8ff',desc:'飄在半空中，只有「地面」技能打不到它。'},
 control:{name:'控場',color:'#ff9ad0',desc:'能減速、擊退、暈眩或抓走敵人。'},
 support:{name:'支援',color:'#8af0c0',desc:'能幫助身邊的隊友。'},
 global:{name:'全圖',color:'#ffe08a',desc:'有一招能到達地圖上的任何地方。'},
 crew:{name:'載人',color:'#9ae0d0',desc:'可以載著隊友一起行動。'},
 melee:{name:'近戰',color:'#ffb86a',desc:'貼身戰鬥特別強，打不到遠處。'}};
const OF={bike:'light dash',board:'light dodge dash',skate:'light dash',snow:'light support control',car:'swift ram control',coach:'heavy ram control',moto:'swift ram control',tank:'heavy cannon control',heli:'fly cannon heavy',ufo:'fly control',cata:'cannon global',sub:'crew cannon global',mech:'melee dash heavy'};
export const rideMarks=k=>(OF[k]||'').split(' ').filter(Boolean);
