import React from 'react';
import pic from "../assets/scene5.jpeg";
import {  Link } from 'react-router-dom';


function Scene5_taimoshan() {
  function goBack() {
    history.back();
  }
  return (
    <div className="overlay-scene-view">
            <img src={pic} alt="大帽山郊野公園 Tai Mo Shan"/>
            <p className='scene-description'> 
            大帽山高達九百五十七米，是香港最高峰；環繞其四周的，便是佔地一千四百四十公頃的大帽山郊野公園。成立於一九七九年大帽山郊野公園，東面及南面分別接鄰大埔滘自然謢理區及城門郊野公園，西面為荃錦公路，及一路之隔的大欖郊野公園；北面為林村。
           
            <button className='close-btn' onClick={goBack}>X</button>
            </p>
   </div>
  );
}

export default Scene5_taimoshan;