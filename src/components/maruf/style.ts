import styled from "styled-components"
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import IconButton from '@mui/material/IconButton';
import {motion} from 'framer-motion'
import Card from '@mui/material/Card';

export const GoogleXs=styled.div`
width:50px;
height:50px;
display: flex;
justify-content: center;
align-items: center;
border-radius: 50%;
box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
@media (min-width: 601px) {
    display: none;
  }
`
const variants = {
  visible: { opacity: 1, transition: { duration: 3 } },
  hidden: { opacity: 0 }
};
export const AnimateTitle=styled(motion.div)`
  text-align:center;
  margin-top:20px;
  `
/* animate:{x: [50, 150, 50], opacity: 1, scale: 1 }
                transition:{{
                    duration: 5,
                    delay: 0.3,
                    ease: [0.5, 0.71, 1, 1.5],
                }}
  initial={{ opacity: 0, scale: 0.5 }}
                whileHover={{ scale: 1.2 }} */
// `
export const StyledLink=styled(Link)`
text-align: center;
&:hover{
  cursor: pointer;
}
`
export const StyledCard=styled(Card)`
&:last-of-type{
      margin-right:auto;
    }
`
export const StyledAnchor=styled.a`
  
text-decoration: none;
font-size: 20px;
font-weight: 700;
`
export const GoogleSm=styled.div`
box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
padding:12px 10px;
transition: transform 500ms;
&:hover{
  cursor: pointer;
  transform: scale(1.03);
  /* transform:rotate(2deg); */
}
text-align: center;
border-radius: 5px;
margin-bottom: 6px;

`
export const GridSvg=styled(motion(Grid))`

@media (max-width: 601px) {
    display: none;
  }
`
export const StyledIconButton=styled(IconButton)<IStyledIconButton>`
display: ${(props)=>!props.hmenu&&'none' } !important;


`
// width: ${(props)=>props.cod&&'20px'};
// &:hover{
//     cursor: pointer;
// }
interface IStyledIconButton {
  hmenu: boolean;
}