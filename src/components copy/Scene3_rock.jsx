import React from 'react';
import pic from "../assets/scene3.jpeg";
import {  Link } from 'react-router-dom';


function Scene3_rock() {
  function goBack() {
    history.back();
  }
  return (
    <div className="overlay-scene-view">
            <img src={pic} alt="望夫石 Amah Rock"/>
            <p className='scene-description'>望夫石位於香港新界沙田區的紅梅谷對上的一個小山崗上，高度海拔約250米。望夫石在2007年的「珍惜岩石自然美 ─ 香港最美岩石選舉」活動中榮膺首位，成為了沙田區的著名地標。Total distance: 4.62 km
Max elevation: 215 m
Min elevation: 29 m
Total climbing: 431 m
Total descent: -410 m 
<button className='close-btn' onClick={goBack}>X</button></p>
   </div>
  );
}



export default Scene3_rock;