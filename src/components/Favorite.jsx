import '../css/Favorite.css'

export default function Favorite(props){


     return(


        <button type='button' className={`Favorite ${props.isFavorite ? 'liked' : ''}`} onClick = { props.onToggle} aria-label="Favorite">       
        <svg
            className="Favorite-icon"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            strokeWidth="2"
        >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      </button>

    )
}