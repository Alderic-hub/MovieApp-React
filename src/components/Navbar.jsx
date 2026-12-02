import '../css/Navbar.css'
import Genre from './GenreButton'
import { Link } from 'react-router-dom'

export default function Navbar(props){
    return(
        <>
            <header className='Navbar'>
                <div className='Navbar_brand'>
                    <svg
                        className='PopcornIcon'
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        fill='none'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        >
                        {/* Popcorn puffs on top */}
                        <path d="M7 9a2.5 2.5 0 0 1 1.2-4.6 3 3 0 0 1 5.6 0A2.5 2.5 0 0 1 17 9" />
                        <path d="M9.5 8.5a2 2 0 0 1 5 0" />
                        {/* Bucket outline */}
                        <path d="M5 9h14l-1.8 11.5a1 1 0 0 1-1 .5H7.8a1 1 0 0 1-1-.5L5 9z" />
                        {/* Bucket vertical stripes */}
                        <line x1="9.5" y1="9" x2="10.2" y2="21" />
                        <line x1="14.5" y1="9" x2="13.8" y2="21" />
                    </svg>
                    <h2>Watchlist</h2>
                </div>
                <div>
                    <Link to="/"  onClick={props.on_home_click}>Home</Link>
                    <Link to="/favorites"><span>Favorites</span></Link>
                </div>
                <div className='GenreButton'>
                    <Genre/>
                </div>
            

                
            </header>
        </>
        
    )
}