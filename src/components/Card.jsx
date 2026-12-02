import "../css/Card.css"
import Rating from'./Rating'
import Favorite from "./Favorite"

export default function Card (props){
    return (
        <div className="card">
            <img src= {props.url} alt={props.alt} />
            <div className="fav_and_rating">
                <Rating rating = {props.rating}/>
                <Favorite onToggle = {props.onToggle} isFavorite={props.isFavorite}/>

            </div>

            
        </div>
    )
}