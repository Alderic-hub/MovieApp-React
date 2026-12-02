import Card from './Card'
import '../css/MovieRow.css'

export default function MovieRow(props) {
  return (
    <div className='Movie-row_and_heading'>

        <h2 className='heading'>{props.heading}</h2>

        <div className="movie-row">
        {props.movies.map((movie) => (
            <Card key={movie.id} 
                isFavorite={props.isFavorite.includes(movie.id)}
                onToggle = {()  => props.onToggle(movie.id)}
                rating = {movie.vote_average}
                alt = {movie.title}
                url = {"https://image.tmdb.org/t/p/w1280" + movie.poster_path}  
            />
        ))}
        </div>
    </div>
  );
}
