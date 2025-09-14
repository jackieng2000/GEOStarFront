import React from 'react';
import pic from "../assets/scene4.jpeg";
import {  Link } from 'react-router-dom';


function Scene4_mac7() {
  function goBack() {
    history.back();
  }
  return (
    <div className="overlay-scene-view">
            <img src={pic} alt="麥理浩徑第七段 Maclehose 7"/>
            <p className='scene-description'> 
            麥理浩徑第七段在城門水塘開始。由城門道的燒烤場起行，走過水塘主壩，先欣賞城門水塘之風光。及後在主壩盡頭的梯級上走數步，橫過馬路，便開始漫長的上坡路段。這段路徑由梯級轉為山徑，帶點上落，隨後斜度漸增，景觀亦漸變開揚，而首個目標針山亦已聳立在前。沿沙石山徑上攀，接近針山時坡度驟增，而山徑也安裝木板，以便遊人攀上山峰。
            <button className='close-btn' onClick={goBack}>X</button>
            </p>
   </div>
  );
}

export default Scene4_mac7;