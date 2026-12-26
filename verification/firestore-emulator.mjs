// Local-only security regression: never imports the production app configuration.
import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase/app';
import {getFirestore,connectFirestoreEmulator,doc,setDoc,getDocFromServer,deleteDoc,serverTimestamp,runTransaction,terminate,collection,getDocsFromServer} from 'firebase/firestore';
import {addBooking,occupiedSeats,allSeats,theatres,times,dateISO} from '../src/bookingModel.js';
const apps=[];let count=0;
function client(name,uid,verified){
 const app=initializeApp({projectId:'demo-cineverse',apiKey:'demo-only-key',appId:'demo-only-app'},name);
 const db=getFirestore(app);
 connectFirestoreEmulator(db,'127.0.0.1',8087,uid?{mockUserToken:{sub:uid,user_id:uid,email:uid+'@example.test',email_verified:verified}}:{});
 apps.push({app,db});return db;
}
const owner=client('owner','buyer',true), second=client('second','buyer',true), intruder=client('intruder','other',true), unverified=client('unverified','buyer',false),guest=client('guest',null,false);
const ref=(db,uid='buyer',project='cineverse')=>doc(db,'users',uid,'projects',project);
const payload=data=>({data,updatedAt:serverTimestamp()});
async function pass(name,fn){await fn();console.log('PASS',name);count++}
async function deny(name,fn){await assert.rejects(fn,e=>e.code==='permission-denied');console.log('PASS denied',name);count++}
try{
 await pass('verified owner may create own data',()=>setDoc(ref(owner),payload({bookings:[],favorites:[],savedMovies:{}})));
 await pass('verified owner may read own data',async()=>assert((await getDocFromServer(ref(owner))).exists()));
 await deny('unauthenticated read',()=>getDocFromServer(ref(guest)));
 await deny('unauthenticated write',()=>setDoc(ref(guest),payload({})));
 await deny('unverified account read',()=>getDocFromServer(ref(unverified)));
 await deny('unverified account write',()=>setDoc(ref(unverified),payload({})));
 await deny('different UID reads account data',()=>getDocFromServer(ref(intruder)));
 await deny('different UID overwrites account data',()=>setDoc(ref(intruder),payload({})));
 await deny('different UID lists account projects',()=>getDocsFromServer(collection(intruder,'users','buyer','projects')));
 await deny('unknown project write',()=>setDoc(ref(owner,'buyer','unknown'),payload({})));
 await deny('extra top-level field',()=>setDoc(ref(owner),{...payload({}),role:'admin'}));
 await deny('non-map data',()=>setDoc(ref(owner),payload([])));
 await deny('client-controlled timestamp',()=>setDoc(ref(owner),{data:{},updatedAt:'fake'}));
 await deny('owner deletion',()=>deleteDoc(ref(owner)));
 for(const project of ['wanderlust','fintrack','careerhub'])await pass('shared rules preserve '+project,()=>setDoc(ref(owner,'buyer',project),payload({fixture:project})));
 await pass('other account can write only its own data',()=>setDoc(ref(intruder,'other'),payload({bookings:[]})));
 const movie={id:'film-1',title:'Neon Horizon'},date=dateISO(1),time=times[0];
 const seat=allSeats.find(s=>!occupiedSeats([],movie,theatres[0],date,time).has(s));
 const book=(db,id)=>runTransaction(db,async tx=>{const target=ref(db),snap=await tx.get(target);const next=addBooking(snap.data().data,{id,theatre:theatres[0],date,time,seats:[seat],method:'UPI'},movie);tx.set(target,payload(next));return next;});
 await pass('concurrent same-user same-show seat book only once',async()=>{const results=await Promise.allSettled([book(owner,'a'),book(second,'b')]);assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal((await getDocFromServer(ref(owner))).data().data.bookings.length,1);});
 console.log('RULES CHECKS:',count,'passed');
}finally{for(const {app,db} of apps){await terminate(db);await deleteApp(app);}}
