import React from 'react';
import pic1 from "../assets/scene1.jpeg";
import pic2 from "../assets/scene2.jpeg";
import pic3 from "../assets/scene3.jpeg";
import pic4 from "../assets/scene4.jpeg";
import pic5 from "../assets/scene5.jpeg";
import pic6 from "../assets/scene11.jpeg";
import {  Link } from 'react-router-dom';


function Page() {
  return (
   <div className='page-container'>
      <h2 style={{ color: '#000000' }}>Trail Running</h2>
         <div className="page-image">
            <div><img src={pic1} alt="East Dam"/><Link to='eastdam'>東壩 EastDam</Link></div>
         </div>
         <div className="page-image">
            <div><img src={pic2} alt="Ma On Shan"/><Link to='maonshan'>馬鞍山 Ma On Shan</Link></div>
         </div>
         <div className="page-image">
            <div><img src={pic3} alt="Amah Rock"/><Link to='rock'>望夫石 Amah Rock</Link></div>
         </div>
         <div className="page-image">
            <div><img src={pic4} alt="mac7"/><Link to='mac7'>麥理浩徑第七段 Maclehose7</Link></div>
         </div>
         <div className="page-image">
            <div><img src={pic5} alt="taimoshan"/><Link to='taimoshan'>大帽山 TaiMoShan</Link></div>
         </div>d
         <div className="page-image">
            <div><img src={pic6} alt="paktamau"/><Link to='paktamau'>北潭凹 Pak Tam Au</Link></div>
         </div>
   </div>
  );
}



export default Page;