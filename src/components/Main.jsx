import { useState } from 'react'

const Main = () => {
    const [meme, setMemes] = useState({
        topText: "One does not simply",
        bottomText: "Walk into Mordor",
        imageUrl: 'http://i.imgflip.com/1bij.jpg'
    })

    function handleMemsChange(event){
        const {name, value} = event.target
        console.log(name)
        console.log(value)
        setMemes((prevMeme) => {
            return {
                ...prevMeme,
                [name]: value,
            }
        })
    }

  return (
        <main>
            <div className="form">
                <label>Top Text
                    <input
                        type="text"
                        placeholder="One does not simply"
                        name="topText"
                        onChange={handleMemsChange}
                        value={meme.topText}
                    />
                </label>

                <label>Bottom Text
                    <input
                        type="text"
                        placeholder="Walk into Mordor"
                        name="bottomText"
                        onChange={handleMemsChange}
                        value={meme.bottomText}
                    />
                </label>
                <button>Get a new meme image 🖼</button>
            </div>
            <div className="meme">
                <img src={meme.imageUrl} />
                <span className="top">{meme.topText}</span>
                 <span className="bottom">{meme.bottomText}</span>
            </div>
        </main>
    )
}

export default Main
