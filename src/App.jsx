import { useState, useEffect, useRef} from 'react'
import Navbar from './components/Navbar'
import MovieRow from './components/MovieRow'
import Searchbar from './components/Searchbar'
import {favorite_movies} from "./assets/favoriteMovies"
import { Route, Routes } from 'react-router-dom'
import {get40TrendingMovies, searchMovies, getFavoriteMovies} from './assets/TMDBmovies'
import './app.css'

export default function App(){

    const searchRef = useRef(null);
    const [favortieMovies, setFavoriteMovies] = useState([])
    const [page, setPage] = useState(1);
    const [searchpage, setSearchpage] = useState(1)
    const [currentSearch, setCurrentSearch] = useState('');
    const [searchMode, setSearchMode] = useState(false);
    const [search_movies, setSearch_movies] = useState([]);
    const [movies,setMovies] = useState(() =>{
    const saved = sessionStorage.getItem('movies')
    return saved? JSON.parse(saved): []
    })
    const [favorite, setFavorite] = useState(() =>{
        const saved = sessionStorage.getItem('favorite_movies')
        return saved? JSON.parse(saved):favorite_movies
        })


  
    useEffect( () => {

            const first_movie_load = async () => {
            const new_movies =  await get40TrendingMovies({page:1})
            setSearchMode(false)
            if (new_movies){
                setMovies(new_movies)
                setPage(2);
            }
            }
            first_movie_load()
    }, []); 

    useEffect ( () => {
        const fetchFavoriteMovies = async () => {
            const new_favorite_movies = await getFavoriteMovies({favorite: favorite})   
            setFavoriteMovies(new_favorite_movies)
        }
        fetchFavoriteMovies()
    }, [favorite])

    useEffect(()=>{
        sessionStorage.setItem('movies',JSON.stringify(movies))
    },[movies])
 
    
    useEffect(()=>{
        sessionStorage.setItem('favorite_movies',JSON.stringify(favorite))
    },[favorite])


    function toggleFavorite(userId) {

        setFavorite((prevfavorite) =>{
            const exists = prevfavorite.includes(userId)
            if (exists){

                return prevfavorite.filter((id) => id!==userId)
                
        }
       
             return [...prevfavorite, userId];
        } ); 
    }

    async function searchclick() {

        const query = searchRef.current.value.trim();

        if (!query) return;

        const new_Search_movies = await searchMovies({ query, page:1})
        if (new_Search_movies){
            setSearch_movies(new_Search_movies)
            setCurrentSearch(query)
            setSearchMode(true)
            setSearchpage(2)
        }

    }


    const Load_more = async () =>{

        
        if (searchMode){
            const new_setSearch_movies = await searchMovies({query : currentSearch, page : searchpage } )
            if (new_setSearch_movies){
                setSearch_movies((prevsetSearch_movies) => [
                    ...prevsetSearch_movies,
                    ...new_setSearch_movies.filter(
                        (newMovie) => !prevsetSearch_movies.some((existingMovie) => existingMovie.id === newMovie.id)
                    ),
                ])
                setSearchpage((prevPage) => prevPage + 1);
            }
        }
        else {
            const new_movies =  await get40TrendingMovies({page : page})
            if (new_movies){
                setMovies((prevMovies) => [
                    ...prevMovies,
                    ...new_movies.filter(
                        (newMovie) => !prevMovies.some((existingMovie) => existingMovie.id === newMovie.id)
                    ),
                ]);
            }
            setPage((prevPage) => prevPage + 1);
        }
        }
    const handleKeydown = (e) => {
        if (e.key === 'Enter') {
            searchclick();
        }
    };
    const on_home_click = () => {
        setSearchMode(false);
        setCurrentSearch('');
        searchRef.current.value = '';
    };
    return(
        
        <>
            <Navbar
                on_home_click = {on_home_click}
            />
            <div className="MainBody">
                <Routes>
                {/* Home Page */}
                <Route
                    path="/"
                    element={
                    <>
                        <Searchbar 
                        searchRef = {searchRef}
                        searchclick = {searchclick}
                        handleKeydown = {handleKeydown}
                        />
                        <MovieRow
                        movies={searchMode? search_movies : (movies)}
                        heading={searchMode? "Search results" : "Trending"}
                        isFavorite={favorite}
                        onToggle={toggleFavorite}
                        />
                        <button onClick={()=>{Load_more()}}>Load More</button>
                    </>
                    }
                />

                {/* Favorites Page */}
                <Route
                    path="/favorites"
                    element={
                    <MovieRow
                        movies={(favortieMovies)}
                        heading="My Favorites"
                        isFavorite={favorite}
                        onToggle={toggleFavorite}
                    />
                    }
                />
                </Routes>
            </div>
            

        </>
    )
}