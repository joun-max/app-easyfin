
import React, {useEffect, useState} from 'react';
  
const ScrollTop = () =>{
  
  const [visible, setVisible] = useState(false)
  
  const toggleVisible = () => {
    const scrolled = document.documentElement.scrollTop;
    if (scrolled > 300){
      setVisible(true)
    } 
    else if (scrolled <= 300){
      setVisible(false)
    }
  };
  
  const scrollToTop = () =>{
    window.scrollTo({
      top: 0, 
      behavior: 'smooth'
    });
  };

  useEffect(()=>{
    window.addEventListener('scroll', toggleVisible);

    // return () => {
    //   window.removeEventListener('scroll');
    // }
  },[])
  
  
  return (
    
    <button onClick={scrollToTop} className='btn_scroll_top' style={{display: visible ? 'inline' : 'none'}}>
        <i className="bi bi-arrow-up-circle-fill" style={{fontSize:"2rem"}}></i>
    </button>
  );
}
  
export default ScrollTop;