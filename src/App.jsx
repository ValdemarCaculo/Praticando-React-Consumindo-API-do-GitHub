
import { useEffect, useState } from 'react'
import './App.css'
import Loading from './Components/Loading/index'

function App() {

  const [query, setQuery] = useState("");
  const [searchresults, setSearchResults] = useState([]);
  const [username, setUsername] = useState("");
  const [isloading, setIsLoading] = useState(false);
  const [repos, setRepos] = useState([]);

  useEffect(() => {
    if (!username) return;
    fetch(`https://api.github.com/users/${username}/repos?type=public&sort=updated&per_page=100`)
      .then(res => res.json())
      .then((data) => {

        const result = data.sort((a, b) => (a.stargazers_count < b.stargazers_count ? 1 : -1))
        setRepos(result)
      })
  }, [username]);

  const handleSearchButton = async () => {

    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    //https://docs.github.com/en/rest/search/search?apiVersion=2026-03-10#search-users
    setIsLoading(true);

    try {
      const url = await fetch(`https://api.github.com/search/users?q=${query}`)
      const data = await url.json();
      setSearchResults(data.items || []);

    } catch (error) {
      console.error(error);
      setSearchResults([]);
    } finally {
      setIsLoading(false)
    }

  }

  return (
    <main>

      <section className="search" >
        <input type="search"
          onChange={({ target }) => setQuery(target.value)}
          placeholder='User Name' />

        <button onClick={handleSearchButton}> {isloading ? <Loading /> : "Pesquisar"}</button>

        {!!searchresults.length && (
          <>
            <h2>Resultado da Busca</h2>
            <ul>
              {searchresults.map((user) => (
                <li key={user.id}>
                  <img src={user.avatar_url} alt={`Foto de ${user.login}`} />
                  {user.login}

                  {username === user.login ? " ✅" : (<button onClick={() => { setUsername(user.login) }}>Selecionar</button>)}

                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="repos">
        {username ?
          <>
            <h1>Repositorio de {username}</h1>

            {username.length ?
              <ul>
                {(repos.map((repo) => (

                  <li key={repo.id}>
                    {repo.name} ({repo.stargazers_count})
                  </li>

                )))}
              </ul> : "Carregando..."}

          </>

          :
          (<p>Faça uma busca primeiro</p>)}
      </section>


    </main>
  )
}

export default App
