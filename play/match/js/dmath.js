// sin, cos and atan2 built only from + - * / so that two different devices get exactly the same bits. Browsers may round their own versions differently,
// and in a duel both devices compute the whole match themselves: one different bit would let the two matches drift apart. Coefficients: fdlibm.
const P2=Math.PI/2;
const ks=x=>{const z=x*x;return x+x*z*(-1.66666666666666324348e-1+z*(8.33333333332248946124e-3+z*(-1.98412698298579493134e-4+z*(2.75573137070700676789e-6+z*(-2.50507602534068634195e-8+z*1.58969099521155010221e-10)))))};
const kc=x=>{const z=x*x;return 1-z/2+z*z*(4.16666666666666019037e-2+z*(-1.38888888888741095749e-3+z*(2.48015872894767294178e-5+z*(-2.75573143513906633035e-7+z*(2.08757232129817482790e-9+z*-1.13596475577881948265e-11)))))};
const quad=(x,o)=>{const n=Math.round(x/P2),r=x-n*P2,q=((n+o)%4+4)%4;return q===0?ks(r):q===1?kc(r):q===2?-ks(r):-kc(r)};
export const dsin=x=>quad(x,0),dcos=x=>quad(x,1);
const A=[3.33333333333329318027e-1,-1.99999999998764832476e-1,1.42857142725034663711e-1,-1.11111104054623557880e-1,9.09088713343650656196e-2,-7.69187620504482999495e-2,6.66107313738753120669e-2,-5.83357013379057348645e-2,4.97687799461593236017e-2,-3.65315727442169155270e-2,1.62858201153657823623e-2];
const at=x=>{const z=x*x;let s=0;for(let i=10;i>=0;i--)s=s*z+A[i];return x-x*z*s}; // |x| <= 7/16
const atan01=x=>x<=.4375?at(x):x<=.6875?.46364760900080609352+at((2*x-1)/(2+x)):.78539816339744827900+at((x-1)/(x+1));
export const datan2=(y,x)=>{const a=Math.abs(x),b=Math.abs(y);if(a===0&&b===0)return x<0||Object.is(x,-0)?(y<0?-Math.PI:Math.PI):0;let r=b<=a?atan01(b/a):P2-atan01(a/b);if(x<0)r=Math.PI-r;return y<0?-r:r};
