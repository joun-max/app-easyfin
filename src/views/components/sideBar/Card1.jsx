import React from 'react'
import styles from "./styles.module.css";

function Card1({children}) {
  return (
    <div className={styles.card_main}>
        {children}
    </div>
  )
}

export default Card1