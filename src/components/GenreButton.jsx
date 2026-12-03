import '../css/GenreButton.css'

export default function GenreButton(){
    return(
        <button className='genre_button' type='button' aria-label="Genre">
            <svg
                className="genre-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
                >
                <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" />
            </svg>
            <span> Genre</span>
        </button>
    )
}
