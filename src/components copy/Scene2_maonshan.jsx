import React from 'react';
import pic from "../assets/scene2.jpeg";
import {  Link } from 'react-router-dom';


function Scene2_maonshan() {
  function goBack() {
    history.back();
  }
  return (
  
    <div className="overlay-scene-view">
       <img src={pic} alt="馬鞍山 East Dam"/>
        <p className='scene-description'>馬鞍山（位於香港新界東北部，橫跨沙田區及大埔區（西貢北）兩區，分隔沙田和西貢市，高702米，是新界東部最高的主體山峰，在新界大陸繼大帽山群峰之後排行第二，而以全港主體山峰計則排行第六，全港山峰高度計則排行第十二。 馬鞍山地形峭拔，山路崎嶇難行，只適合有豐富遠足經驗的人士前往。公園內較受遊人歡迎的郊遊路線，包括馬鞍山郊遊徑、企嶺下樹木研習徑、麥理浩徑第四段及衞奕信徑第四段。其中麥理浩徑第四段及馬鞍山郊遊徑，均途經昂平高原，視野遼闊。
        <button className='close-btn' onClick={goBack}>X</button></p>
  </div>
  );
}



export default Scene2_maonshan;