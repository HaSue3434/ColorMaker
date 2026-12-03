import "../../common.css";
import "../../styles/header/header.css"
import Search from "../../assets/Icons/search.svg?react"

export default function Header(){

    return(
        <>
            <div className="fixed-header">
                <div className="contain-header">
                    <form className="search-form">
                        <label htmlFor="header-search-input" className="sr-only">
                            <Search/>
                        </label>
                        <input
                            id="header-search-input"
                            type="search"
                            className="search-input"
                            placeholder="색상 이름 또는 태그로 검색"
                            autoComplete="off"
                        />
                    </form>
                    <div className="sort-box">
                        <form className="sort-form">
                            <label htmlFor="sort-select" className="sort-label">
                                필터: 
                            </label>
                            <select
                                  id="sort-select"
                                  className="sort-select"
                            >
                              <option value="latest">최신순</option>
                              <option value="popular">인기순</option>
                            </select>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}