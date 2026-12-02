import '../css/Searchbar.css'

export default function Searchbar(props){
    return(
        <div className='searchBar' >
            <input 
                type="text" 
                placeholder='What would you like to watch?'  
                onKeyDown={props.handleKeydown}
                ref={props.searchRef} 
                aria-label="Search movies"
            />
            <button className='search_icon' onClick={props.searchclick}>
                <svg
                    className="search-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
            </button>
        </div>

    )
   
}