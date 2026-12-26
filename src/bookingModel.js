export const theatres=['CineVerse Central • Bengaluru','Aurora Cinemas • Bengaluru','Silver Screen • Bengaluru'];
export const times=['10:30 AM','1:45 PM','4:30 PM','7:20 PM','10:00 PM'];
export const allSeats=['A','B','C','D','E','F'].flatMap(r=>Array.from({length:8},(_,i)=>r+(i+1)));
export const methods=['UPI','Card','Net Banking'];
export const seatPrice=s=>['E','F'].includes(s[0])?280:190;
export const dateISO=(offset=0,now=new Date())=>{const d=new Date(now);d.setDate(d.getDate()+offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export function normalizeState(value){
 const s=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 return {...s,bookings:Array.isArray(s.bookings)?s.bookings:[],favorites:Array.isArray(s.favorites)?s.favorites:[],savedMovies:s.savedMovies&&typeof s.savedMovies==='object'&&!Array.isArray(s.savedMovies)?s.savedMovies:{}};
}
export function availableShow(date,time,now=new Date()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<dateISO(0,now)||date>dateISO(14,now)||!times.includes(time))return false;
 const [h,m,period]=time.match(/(\d+):(\d+) (AM|PM)/).slice(1);
 const [y,month,day]=date.split('-').map(Number);
 const show=new Date(y,month-1,day,Number(h)%12+(period==='PM'?12:0),Number(m));
 return dateISO(0,show)===date&&show>now;
}
export function occupiedSeats(bookings,movie,theatre,date,time){
 const occupied=new Set(bookings.filter(b=>b.status!=='Cancelled'&&(b.movieId?b.movieId===movie.id:b.title===movie.title)&&b.theatre===theatre&&b.date===date&&b.time===time).flatMap(b=>b.seats||[]));
 allSeats.filter((_,i)=>(i*13+movie.title.length+time.length+date.charCodeAt(9))%17<3).forEach(s=>occupied.add(s));
 return occupied;
}
export function totals(seats){const subtotal=seats.reduce((p,s)=>p+seatPrice(s),0);return {subtotal,fee:seats.length*25,total:subtotal+seats.length*25};}
export function addBooking(state,booking,movie,now=new Date()){
 const s=normalizeState(state);
 if(s.bookings.some(b=>b.id===booking.id))throw Error('Booking already exists.');
 if(movie.upcoming||!theatres.includes(booking.theatre)||!availableShow(booking.date,booking.time,now)||!methods.includes(booking.method))throw Error('Choose an available future show and payment method.');
 const seats=booking.seats;
 if(!Array.isArray(seats)||seats.length<1||seats.length>8||new Set(seats).size!==seats.length||seats.some(x=>!allSeats.includes(x)))throw Error('Choose one to eight valid seats.');
 const taken=occupiedSeats(s.bookings,movie,booking.theatre,booking.date,booking.time);
 if(seats.some(x=>taken.has(x)))throw Error('One or more seats have already been booked. Choose different seats.');
 return {...s,bookings:[{...booking,movieId:movie.id,title:movie.title,status:'Confirmed',total:totals(seats).total},...s.bookings]};
}
export function cancelBooking(state,id,now=new Date()){
 const s=normalizeState(state);
 const b=s.bookings.find(x=>x.id===id);
 if(!b||b.status==='Cancelled')throw Error('This booking is already cancelled or unavailable.');
 return {...s,bookings:s.bookings.map(x=>x.id===id?{...x,status:'Cancelled',refund:x.total,refundStatus:'Simulated refunded',refundAt:now.toISOString(),refundRef:'CV-RF-'+x.id}:x)};
}
