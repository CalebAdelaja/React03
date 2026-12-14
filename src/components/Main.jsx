import { useEffect, useState, useRef } from 'react'
// import WindowTracker from '../WindowTracker'
const Main = () => {
    const [memes, setMemes] = useState({
        topText: "One does not simply",
        bottomText: "Walk into Mordor",
        imageUrl: 'http://i.imgflip.com/1bij.jpg'
    })
    const [show, setShow] = useState(true)
    function toggleShow() {
        setShow((prevShow) => {
            return !prevShow
        })
    }
    const count = useRef(0);
    useEffect(() => {
        count.current++
    })
    console.log(count)
    console.log(count.current)
    const [allMemes, setAllMemes] = useState([])
    console.log(allMemes)
    useEffect(() => {
        async function fetchMemesData() {
            let res = await fetch("https://api.imgflip.com/get_memes")
            let memesData = await res.json()
            // console.log(memesData)
            // console.log(memesData.data.memes)
            setAllMemes(memesData.data.memes)
            console.log(count.current)
        }
        fetchMemesData();
    }, [])// 

    function getMemesImage(){
        const randomImage = Math.floor(Math.random() * allMemes.length)
        console.log(randomImage)
        const newMemeUrl = allMemes[randomImage].url
        console.log(newMemeUrl)
        setMemes((prevMemes) => {
            return {
                ...prevMemes,
                imageUrl: newMemeUrl
            }
        })
    }
    // console.log(allMemes.url)
    // const [count, setCount] = useState(1)
    // const [starWarsData, setStarWarsData] = useState({})
    // useEffect(() => {
    //     console.log(`const is ${count}`)
    //     fetch(`https://swapi.dev/api/people/${count}`)
    //     .then(res => res.json())
    //     .then(data => setStarWarsData(data))
    // }, [count])//The steup callback function will on run after the component is been displayed to the page.

    function handleMemsChange(event){
        const {name, value} = event.target
        // console.log(name)
        // console.log(value)
        setMemes((prevMeme) => {
            return {
                ...prevMeme,
                [name]: value,
            }
        })
    }

    console.log("component rendered!")

  return (
    <>
        <main>
            <div className="form">
                <label>Top Text
                    <input
                        type="text"
                        placeholder="One does not simply"
                        name="topText"
                        onChange={handleMemsChange}
                        value={memes.topText}
                    />
                </label>

                <label>Bottom Text
                    <input
                        type="text"
                        placeholder="Walk into Mordor"
                        name="bottomText"
                        onChange={handleMemsChange}
                        value={memes.bottomText}
                    />
                </label>
                <button onClick={getMemesImage}>Get a new meme image 🖼</button>
            </div>
            <div className="meme">
                <img src={memes.imageUrl} />
                <span className="top">{memes.topText}</span>
                 <span className="bottom">{memes.bottomText}</span>
            </div>
        </main>
        {/* <div className='container'>
            <button className='windowTrackerButton' onClick={toggleShow}>
                Toggle WindowTracker
            </button>
            {show && <WindowTracker />}
            <h1>{count.current}</h1>
            <button>
                Increase
            </button>
        </div> */}
        {/* <div>
            <h2>The count is {count}</h2>
            <button className='countBtn' onClick={() => setCount(prevCount => prevCount + 1)}>Get next character</button>
            <pre>{JSON.stringify(starWarsData, null, 2)}</pre>
        </div> */}
    </>
        
    )
}

export default Main
