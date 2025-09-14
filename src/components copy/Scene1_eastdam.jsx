import React from 'react';
import pic from "../assets/scene1.jpeg";
import {  Link } from 'react-router-dom';

// function ret() {
//     history.back();
//   }
function Scene1_eastdam() {
  function goBack() {
    history.back();
  }
  return (
   <div className="overlay-scene-view">
       <img src={pic} alt="東壩 East Dam"/>
       <p className='scene-description'>東壩是香港萬宜水庫的一部分，位於西貢東部，以其壯觀的六角形岩柱、巨型混凝土消波塊防波堤以及被地質公園標誌性錨形石所象徵的萬宜地質步道聞名。 遊客可以沿著步道欣賞獨特的地質景觀，包括S 形彎曲岩柱、斷層角礫帶、海蝕洞和獨特的破邊洲。 由於交通限制，通常需要搭乘穿梭巴士或的士前往，但這個地點是地質愛好者、徒步旅行者和攝影師的熱門目的地。 
       <button className='close-btn' onClick={goBack}>X</button>
       </p>
       
  </div>
       );
}



export default Scene1_eastdam;