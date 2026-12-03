import Card from './Card'
import '../css/MovieRow.css'

export default function MovieRow(props) {
  return (
    <div className='Movie-row_and_heading'>

        <h2 className='heading'>{props.heading}</h2>

        <div className="movie-row">
        {props.movies.map((movie) => (
            <Card key={movie.id} 
                id={movie.id}
                title={movie.title}
                rating={movie.vote_average}
                releaseDate={movie.release_date}
                language={movie.original_language}
                url={"https://image.tmdb.org/t/p/w500" + movie.poster_path}  
            />
        ))}
        </div>
    </div>
  );
}