import React, {useEffect, useState} from "react";
import {useLanguage} from "../../context/LanguageContext";
export default function ThemeToggle(){
 const {t}=useLanguage();
 const [dark,setDark]=useState(false);
 useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light";try{localStorage.setItem("vartha_theme",dark?"dark":"light")}catch{}},[dark]);
 return <button type="button" className="premium-toggle" aria-label={t(dark?"theme.light":"theme.dark")} title={t(dark?"theme.light":"theme.dark")} aria-pressed={dark} onClick={()=>setDark(!dark)}>{dark?"☀":"☾"}</button>;
}
