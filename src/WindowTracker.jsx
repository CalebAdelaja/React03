import { useState, useEffect } from 'react'

const WindowTracker = () => {
    const [windowWidth, setWindowWidth] = useState(window.innerWidth)
    useEffect(() => {
        const resizeWindowWidth = () => {
            console.log("Resized!")
           setWindowWidth(window.innerWidth)
        } 
        window.addEventListener("resize", resizeWindowWidth)

        return () => {
          console.log("Clean up code!")
          window.removeEventListener("resize", resizeWindowWidth)
        }
    }, [windowWidth])
  return (
    <div>
      <h1>Window width: {windowWidth}</h1>
    </div>
  )
}

export default WindowTracker
