import React from 'react';
import pic from "../assets/scene11.jpeg";
import {  Link } from 'react-router-dom';


function Scene6_paktamau() {
  function goBack() {
    history.back();
  }
  return (
    <div className="overlay-scene-view">
            <img src={pic} alt=" Pak Tam Au"/>
            <p className='scene-description'> 
            北潭凹營地位於西貢東郊野公園。是熱門的遠足活動起步點，亦是麥理浩徑第三段起步點，旁有北潭凹村，北潭凹亦是一處野外定向訓練的理想場地。
            赤徑﹕是西貢歷史悠久的古村之一，超過二百多年歷史，位於大灘海峽內，灣內風平浪靜。村內現已經很少人居住，村內有士多、碼頭、青年旅舍，亦有渡輪往返黃石碼頭及塔門等地。
            <button className='close-btn' onClick={goBack}>X</button>
           </p>
   </div>
  );
}

export default Scene6_paktamau;