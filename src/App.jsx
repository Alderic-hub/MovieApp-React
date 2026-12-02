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
    const [searchTotalpages, setSearchTotalpages] = useState(0);
    const [isSearchloading, setIsSearchLoading] = useState(false);
    const searchRequestId = useRef(0);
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

        if (!query || isSearchloading) return;

        const requestId = ++searchRequestId.current;

        setIsSearchLoading(true);
        setSearch_movies([]);
        setSearchpage(2);
        setCurrentSearch(query);
        setSearchMode(true);

        try {
            const data = await searchMovies({ query, page: 1 });

            if (requestId !== searchRequestId.current) return;

            setSearch_movies(data.results);
            setSearchTotalpages(data.total_pages);
        }finally {
            if (requestId === searchRequestId.current){
            setIsSearchLoading(false);}
        }
    }

    const Load_more = async () =>{
        
        if (searchMode) {

            if (isSearchloading || searchpage > searchTotalpages) return;

            setIsSearchLoading(true);

            try {
                const data = await searchMovies({
                    query: currentSearch,
                    page: searchpage
                });

                setSearch_movies(prev => {
                    const existingIds = new Set(prev.map(movie => movie.id));

                    return [
                        ...prev,
                        ...data.results.filter(movie => !existingIds.has(movie.id))
                    ];
                });

                if (data.results.length > 0) {
                    setSearchpage(prev => prev + 1);
                }

            } finally {
                setIsSearchLoading(false);
                console.log("searchmovies", search_movies)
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
        setSearch_movies([]);
        setSearchTotalpages(0);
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
                        <button onClick={()=>{Load_more()} } disabled={ searchMode && (isSearchloading || searchpage > searchTotalpages)}>
                            Load More
                        </button>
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