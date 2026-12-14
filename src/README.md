# import { useEffect, useState } from 'react'

# REACT NOTES: UNDERSTANDING `useEffect`, DEPENDENCIES, CLEANUP FUNCTIONS & STRICT MODE

## 1. INTRODUCTION TO `useEffect`

In React, `useEffect` is a Hook that allows us to synchronise a component with an external system.

Before understanding `useEffect`, we need to understand what an external system means.

An external system is something outside React's rendering process that our component needs to interact with.

Examples include:

- APIs and network requests.
- Browser events.
- Timers such as `setInterval()` and `setTimeout()`.
- Subscriptions to external services.
- WebSocket connections.
- Third-party libraries.

For example, imagine we are building a product application and want to retrieve products from an external API.

React needs a way to perform that operation without causing unnecessary requests whenever the component renders.

This is one of the situations where `useEffect` becomes useful.

### Basic syntax

```jsx
useEffect(() => {
  // Effect code goes here
}, []);
```

There are two important parts:

**1. The effect callback**

```jsx
() => {
  // Effect code goes here
}
```

This is the function containing the work we want React to perform.

**2. The dependency array**

```jsx
[]
```

This tells React which reactive values the effect depends on.

The dependency array determines when React should run the effect again.

---

## 2. THE THREE FORMS OF `useEffect`

There are three common ways to write `useEffect`, depending on whether we provide a dependency array and what we put inside it.

### A. `useEffect` WITHOUT a dependency array

```jsx
useEffect(() => {
  console.log("Effect executed");
});
```

When we don't provide a dependency array, React runs the effect after every committed render.

For example:

```jsx
function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Effect executed");
  });

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

What happens?

1. The component initially renders.
2. The effect executes.
3. We click the button.
4. `setCount()` updates the state.
5. React re-renders the component.
6. The effect executes again.

This continues after every committed render.

IMPORTANT: An effect without a dependency array can easily cause an infinite update loop if it updates state on every execution.

For example:

```jsx
useEffect(() => {
  setCount(count + 1);
});
```

Why can this become an infinite loop?

- Component renders.
- Effect executes.
- Effect updates state.
- State update causes another render.
- Effect executes again.
- Effect updates state again.

This cycle continues.

### B. `useEffect` WITH an empty dependency array `[]`

```jsx
useEffect(() => {
  console.log("Effect executed");
}, []);
```

An empty dependency array tells React that the effect has no reactive dependencies to watch.

Under normal conditions, React runs the effect after the component initially mounts.

It does not rerun the effect just because the component re-renders.

Example:

```jsx
function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Effect executed");
  }, []);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

If we click the button five times:

| Action | Component re-renders? | Effect executes? |
|---|---|---|
| Initial mount | Yes | Yes |
| First click | Yes | No |
| Second click | Yes | No |
| Third click | Yes | No |
| Fourth click | Yes | No |
| Fifth click | Yes | No |

WHY?

Because `setCount()` changes the state, so React re-renders the component.

However, the effect has an empty dependency array. There are no changing dependencies that would cause the effect to run again.

IMPORTANT DISTINCTION:

An empty dependency array does NOT prevent the component from re-rendering.

It only prevents the effect from running again on ordinary subsequent re-renders.

### C. `useEffect` WITH a dependency

```jsx
useEffect(() => {
  console.log("Effect executed");
}, [count]);
```

Here, we have included `count` inside the dependency array.

This tells React:

"Run this effect after the initial mount and whenever the value of `count` changes."

Example:

```jsx
function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Count changed!");
  }, [count]);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

What happens?

| Action | Count | Effect |
|---|---:|---|
| Initial mount | 0 | Executes |
| First click | 1 | Executes |
| Second click | 2 | Executes |
| Third click | 3 | Executes |
| Fourth click | 4 | Executes |
| Fifth click | 5 | Executes |

The effect executes because the dependency value changes after each click.

However, if the component re-renders without `count` changing, the effect does not execute again.

### Quick comparison

| Dependency array | Behaviour |
|---|---|
| No dependency array | After every committed render |
| `[]` | After initial mount |
| `[count]` | After initial mount and whenever `count` changes |
| `[count, name]` | After initial mount and whenever either dependency changes |

React compares dependencies with their previous values using `Object.is`.

---

## 3. WHAT ARE REACTIVE VALUES?

The values we put inside the dependency array are called dependencies.

These are generally reactive values.

A reactive value is a value that can change between component renders, and React needs to account for those changes when determining whether an effect should run again.

Common examples include:

1. Props received from a parent component.
2. State values created using `useState`.
3. Variables declared inside the component.
4. Functions declared inside the component.

Example:

```jsx
function App() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("Caleb");

  useEffect(() => {
    console.log(count);
    console.log(name);
  }, [count, name]);

  return <h1>{name}: {count}</h1>;
}
```

Here:

- `count` is a state value.
- `name` is a state value.
- Both are used inside the effect.
- Therefore, both belong in the dependency array.

### How do I know what to put inside the dependency array?

Use this principle:

**Every reactive value from the component scope that your effect reads should generally be included in the dependency array.**

Consider:

```jsx
function App() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("Caleb");

  useEffect(() => {
    console.log(count);
  }, [count]);

  return <h1>{name}: {count}</h1>;
}
```

The effect reads `count`, but it does not read `name`.

Therefore:

```jsx
[count]
```

is appropriate.

Now consider:

```jsx
useEffect(() => {
  console.log(count);
  console.log(name);
}, [count, name]);
```

The effect reads both values, so both belong in the dependency array.

IMPORTANT:

You should not put every state variable in every dependency array.

Only include the reactive values that the particular effect uses.

React's ESLint plugin, `eslint-plugin-react-hooks`, can also help identify missing dependencies.

### What about values that don't change?

Consider:

```jsx
function App() {
  const name = "Caleb";

  useEffect(() => {
    console.log(name);
  }, [name]);

  return <h1>{name}</h1>;
}
```

Although `name` is declared inside the component, its value is always `"Caleb"` in this example.

It is still a component-scope value that the effect reads, so it belongs in the dependency array.

React will compare it between renders. Since the value remains the same, it will not cause the effect to run again.

---

## 4. WHEN SHOULD I USE `useEffect` AND WHEN SHOULD I NOT USE IT?

One of the most important things about React is knowing when to use `useEffect` and when not to use it.

The main purpose of `useEffect` is to synchronise a React component with an external system.

### When should I use `useEffect`?

Use it when your component needs to synchronise with something outside React.

Examples:

- Fetching data from an API.
- Starting a timer.
- Registering a browser event listener.
- Connecting to a WebSocket.
- Subscribing to an external service.
- Synchronising with a third-party library.

Example: Fetching products.

```jsx
function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("https://dummyjson.com/products")
      .then(response => response.json())
      .then(data => setProducts(data.products));
  }, []);

  return (
    <div>
      {products.map(product => (
        <p key={product.id}>{product.title}</p>
      ))}
    </div>
  );
}
```

Here, we use `useEffect` to retrieve data from an external API and store it in React state.

### When should I NOT use `useEffect`?

Do not use `useEffect` for calculations that can be performed directly during rendering.

Example:

```jsx
function App() {
  const [firstName, setFirstName] = useState("Caleb");
  const [lastName, setLastName] = useState("Adelaja");

  const fullName = firstName + " " + lastName;

  return <h1>{fullName}</h1>;
}
```

We do not need `useEffect` to calculate `fullName`.

Why?

Because `fullName` can be calculated directly from the existing state values.

Another example: Updating a counter when a button is clicked.

```jsx
function App() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <button onClick={handleClick}>
      Count: {count}
    </button>
  );
}
```

We don't need `useEffect` here.

The button click is a user event, so the appropriate place to handle it is inside the event handler.

### Comparison

| Situation | Use `useEffect`? |
|---|---|
| Fetching data from an API | Usually yes |
| Calculating a full name from state | No |
| Updating state when a button is clicked | No |
| Handling form submission | No |
| Starting a timer | Yes |
| Listening to browser events | Yes |
| Calculating a total from an array | No |
| Synchronising with an external system | Yes |

IMPORTANT PRINCIPLE:

- Rendering: Calculate what should appear on the screen.
- Event handlers: Respond to actions performed by users.
- Effects: Synchronise with external systems.

The goal is not to use more `useEffect`. The goal is to use it correctly.

---

## 5. UNDERSTANDING THE CLEANUP FUNCTION

A cleanup function is a function returned from inside the `useEffect` callback.

React calls this function when the previous effect needs to be cleaned up.

Its purpose is to stop, undo, disconnect or cancel something that the effect previously started or established.

### Why do we need cleanup?

Imagine this:

```jsx
useEffect(() => {
  setInterval(() => {
    console.log("Hello Caleb");
  }, 1000);
}, []);
```

This starts a timer that prints `"Hello Caleb"` every second.

But what happens when the component is removed from the screen?

The timer does not automatically stop just because the component disappears.

Why?

Because `setInterval()` is a JavaScript function. Once it starts an interval, that interval continues independently of React's rendering process until it is cleared.

This is why cleanup is necessary.

### Basic cleanup syntax

```jsx
useEffect(() => {

  // SETUP

  return () => {

    // CLEANUP

  };

}, []);
```

The function returned by the effect callback is the cleanup function.

### Timer example

```jsx
useEffect(() => {
  const timer = setInterval(() => {
    console.log("Hello Caleb");
  }, 1000);

  return () => {
    clearInterval(timer);
  };
}, []);
```

Let's understand each part.

**Setup:**

```jsx
const timer = setInterval(() => {
  console.log("Hello Caleb");
}, 1000);
```

This starts an interval.

`1000` means 1,000 milliseconds, which is one second.

**Cleanup:**

```jsx
return () => {
  clearInterval(timer);
};
```

This tells React what to do when the effect needs to be cleaned up.

`clearInterval(timer)` stops the interval created earlier.

The variable `timer` stores the identifier returned by `setInterval()`. We need that identifier so JavaScript knows which interval to stop.

### Very important: The difference between `[]` and `setInterval()`

Consider:

```jsx
useEffect(() => {
  setInterval(() => {
    console.log("Hello Caleb");
  }, 1000);
}, []);
```

A common misunderstanding is:

"If the dependency array is empty, the entire code should only execute once."

That is not how it works.

There are two different things happening.

**React's responsibility:**

React executes the effect after the component initially mounts.

Because the dependency array is empty, the effect does not rerun on ordinary subsequent re-renders.

**JavaScript's responsibility:**

When the effect executes, it starts `setInterval()`.

`setInterval()` then continues executing its callback every second until it is stopped.

Therefore:

- The React effect runs once on initial mount.
- The interval is started once.
- The interval callback executes every second.
- The interval continues until it is cleared.

The empty dependency array controls how often React runs the effect. It does not control how often JavaScript executes the operations started by that effect.

Also, `console.log()` prints to the browser's developer console, not directly onto the webpage.

This is a very important distinction.

---

## 6. WHEN DOES REACT CALL THE CLEANUP FUNCTION?

There are two main situations:

1. Before React runs the effect again because a dependency has changed.
2. When the component unmounts.

### A. Cleanup when dependencies change

Consider:

```jsx
function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Effect setup:", count);

    return () => {
      console.log("Effect cleanup:", count);
    };
  }, [count]);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

Our dependency array contains:

```jsx
[count]
```

That means React needs to run the effect again whenever `count` changes.

However, before running the new effect, React first runs the cleanup function belonging to the previous effect.

Let's examine the sequence.

Initial mount:

```text
Setup: 0
```

First click:

```text
Cleanup: 0
Setup: 1
```

Second click:

```text
Cleanup: 1
Setup: 2
```

Third click:

```text
Cleanup: 2
Setup: 3
```

The sequence is:

**Previous cleanup → New setup**

Why does React do this?

Because the old effect may have established a resource that is no longer needed.

For example, if the old effect started a timer using `count = 0`, React cleans up that old timer before starting a new one using `count = 1`.

### Why does cleanup remember the old value?

Consider:

```jsx
useEffect(() => {
  console.log("Setup:", count);

  return () => {
    console.log("Cleanup:", count);
  };
}, [count]);
```

When the effect is created, the cleanup function has access to the `count` value from that render.

This happens because of a JavaScript concept called a CLOSURE.

A closure allows a function to remember and access variables from the surrounding scope in which it was created.

Therefore, when `count` changes from `0` to `1`, the previous cleanup function still remembers `0`.

That is why it prints:

```text
Cleanup: 0
Setup: 1
```

It is intentional.

### B. Cleanup when a component unmounts

Unmounting means React removes a component from the screen.

For example:

```jsx
function Timer() {
  useEffect(() => {
    const timer = setInterval(() => {
      console.log("Timer is running");
    }, 1000);

    return () => {
      clearInterval(timer);
      console.log("Timer stopped");
    };
  }, []);

  return <h2>My Timer</h2>;
}
```

Another component controls whether the Timer component appears:

```jsx
function App() {
  const [showTimer, setShowTimer] = useState(true);

  return (
    <div>
      <button onClick={() => setShowTimer(!showTimer)}>
        Show / Hide Timer
      </button>

      {showTimer && <Timer />}
    </div>
  );
}
```

What happens?

1. Initially, `showTimer` is `true`.
2. React displays the `Timer` component.
3. The timer effect runs and starts an interval.
4. We click the Show / Hide button.
5. `showTimer` becomes `false`.
6. React removes the `Timer` component.
7. React calls the cleanup function.
8. `clearInterval(timer)` stops the interval.

IMPORTANT:

An empty dependency array does not mean cleanup will never run.

It means the effect does not rerun because of changing dependencies.

The cleanup function still runs when the component unmounts.

---

## 7. PRACTICAL CLEANUP EXAMPLES

### Example 1: Timers

```jsx
useEffect(() => {
  const timer = setInterval(() => {
    console.log("Timer running");
  }, 1000);

  return () => {
    clearInterval(timer);
  };
}, []);
```

Setup starts the timer.

Cleanup stops the timer.

### Example 2: Browser event listeners

```jsx
function App() {
  useEffect(() => {
    function handleResize() {
      console.log("Window width:", window.innerWidth);
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <h1>Resize your browser</h1>;
}
```

Setup:

```jsx
window.addEventListener("resize", handleResize);
```

Registers an event listener that responds whenever the browser window is resized.

Cleanup:

```jsx
window.removeEventListener("resize", handleResize);
```

Removes that event listener.

Notice that we use the same `handleResize` function when adding and removing the listener.

This is important because the browser needs to identify the exact listener being removed.

### Example 3: Subscriptions

```jsx
useEffect(() => {
  const subscription = chatService.subscribe((message) => {
    console.log("New message:", message);
  });

  return () => {
    subscription.unsubscribe();
  };
}, []);
```

Setup subscribes to incoming messages.

Cleanup unsubscribes from the service.

This is useful for chat applications, live notifications and real-time updates.

### Example 4: Fetching data

Sometimes, a user may leave a component before its API request finishes.

You may want to cancel that request.

JavaScript provides `AbortController`.

```jsx
function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch("https://dummyjson.com/products", {
      signal: controller.signal
    })
      .then(response => response.json())
      .then(data => {
        setProducts(data.products);
      })
      .catch(error => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <div>
      {products.map(product => (
        <p key={product.id}>{product.title}</p>
      ))}
    </div>
  );
}
```

Let's understand the important parts.

```jsx
const controller = new AbortController();
```

Creates an object that can cancel certain asynchronous operations.

```jsx
fetch("https://dummyjson.com/products", {
  signal: controller.signal
});
```

Connects the fetch request to the controller.

```jsx
return () => {
  controller.abort();
};
```

When React calls cleanup, the request is aborted if it is still in progress.

The catch block checks for `AbortError` so normal cancellation is not treated as an unexpected error.

Not every fetch request must be cancelled. It depends on the behaviour your application requires.

---

## 8. DOES EVERY `useEffect` NEED A CLEANUP FUNCTION?

No!

A cleanup function is only necessary when there is something to clean up.

Consider:

```jsx
useEffect(() => {
  console.log("Component mounted");
}, []);
```

There is no cleanup requirement here.

Why?

Because we are only printing a message to the console.

We haven't started a timer, registered an event listener or established a connection.

Another example:

```jsx
useEffect(() => {
  document.title = "My React Application";
}, []);
```

This changes the browser tab title.

There isn't necessarily anything to clean up.

However, if the application needs to restore the previous title when the component disappears, we could implement cleanup for that behaviour.

### Comparison

| Effect activity | Cleanup needed? |
|---|---|
| Logging to the console | No |
| Updating the document title | Usually no |
| Starting an interval | Yes |
| Registering an event listener | Yes |
| Subscribing to a service | Yes |
| Opening a connection | Yes |
| Fetching data | Sometimes |

Do not add cleanup simply because you are using `useEffect`.

Add it when something needs to be stopped, undone, disconnected or cancelled.

---

## 9. UNDERSTANDING REACT STRICT MODE

Strict Mode is a development tool provided by React.

It helps developers identify potential problems in their applications.

You can enable it by wrapping your application with `<StrictMode>`.

Example from a Vite React project:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

Notice:

```jsx
<StrictMode>
  <App />
</StrictMode>
```

This means the application is running inside Strict Mode.

### Why does Strict Mode run effects an extra time?

In development, when a component mounts under Strict Mode, React performs an additional setup-and-cleanup cycle.

The simplified sequence is:

```text
First setup
Cleanup
Second setup
```

For example:

```jsx
useEffect(() => {
  console.log("Effect executed");

  return () => {
    console.log("Cleanup executed");
  };
}, []);
```

A simplified development console output is:

```text
Effect executed
Cleanup executed
Effect executed
```

Why does React do this?

It is testing whether the cleanup function correctly reverses the work done by the setup function.

Imagine our timer example:

```jsx
useEffect(() => {
  const timer = setInterval(() => {
    console.log("Timer running");
  }, 1000);

  return () => {
    clearInterval(timer);
  };
}, []);
```

Strict Mode performs:

1. First setup starts timer number 1.
2. Cleanup stops timer number 1.
3. Second setup starts timer number 2.

Only one active timer remains.

Without cleanup, the first timer could remain active alongside the second timer.

### Development versus production

| Environment | Initial effect behaviour |
|---|---|
| Development with Strict Mode | Setup → Cleanup → Setup |
| Development without Strict Mode | Setup |
| Production | Setup |

The extra Strict Mode cycle is development-only.

IMPORTANT:

Do not try to prevent the extra effect execution with tricks such as a `useRef` flag.

Instead, make sure your setup and cleanup logic work correctly.

---

## 10. COMMON MISTAKES TO AVOID

### Mistake 1: Thinking `[]` means the JavaScript operation runs only once

Wrong understanding:

"The dependency array is empty, so nothing inside the effect can execute repeatedly."

Correct understanding:

"The effect is not rerun on ordinary subsequent renders, but an operation started by the effect, such as `setInterval`, can continue executing independently."

### Mistake 2: Thinking the component cannot re-render when using `[]`

An empty dependency array does not prevent component re-renders.

It only controls the effect's execution.

### Mistake 3: Forgetting to clean up timers

Incorrect:

```jsx
useEffect(() => {
  setInterval(() => {
    console.log("Running");
  }, 1000);
}, []);
```

Correct:

```jsx
useEffect(() => {
  const timer = setInterval(() => {
    console.log("Running");
  }, 1000);

  return () => {
    clearInterval(timer);
  };
}, []);
```

### Mistake 4: Thinking cleanup runs immediately after setup

In normal production behaviour, React does not immediately clean up an effect after setting it up.

Cleanup runs before the effect is replaced due to dependency changes, or when the component unmounts.

Strict Mode adds an extra development-only setup-and-cleanup cycle.

### Mistake 5: Thinking every effect needs cleanup

Not every effect needs cleanup.

Only provide it when the effect establishes something that requires cleanup.

---

## 11. THE COMPLETE `useEffect` LIFECYCLE

Here is the overall structure:

```jsx
useEffect(() => {

  // 1. SETUP
  // Start something or establish a connection.

  return () => {

    // 2. CLEANUP
    // Stop, undo or disconnect what setup established.

  };

}, [dependencies]);
```

React manages the lifecycle as follows:

**When the component mounts:**

React runs the effect's setup function.

**When a dependency changes:**

1. React renders the component with the new value.
2. React runs the previous cleanup function.
3. React runs the new setup function.

**When the component unmounts:**

React runs the current cleanup function.

### Visual sequence

```text
COMPONENT MOUNTS
       |
       v
   SETUP RUNS
       |
       v
DEPENDENCY CHANGES?
       |
       v
 CLEANUP RUNS
       |
       v
 NEW SETUP RUNS
       |
       v
COMPONENT UNMOUNTS
       |
       v
 FINAL CLEANUP RUNS
```

The cleanup function ensures that whatever an effect establishes does not continue doing unnecessary work after that effect is no longer needed.

---

## 12. IMPORTANT THINGS TO REMEMBER

1. `useEffect` is used to synchronise a component with an external system.
2. An empty dependency array means the effect runs after initial mount under normal behaviour.
3. No dependency array means the effect runs after every committed render.
4. A dependency array containing `[count]` means the effect runs after initial mount and when `count` changes.
5. Reactive values used by an effect generally belong in its dependency array.
6. Component re-rendering and effect execution are two different things.
7. `setInterval()` continues executing independently of React's rendering.
8. A cleanup function is returned from the effect callback.
9. Cleanup stops, undoes, disconnects or cancels something established by the effect.
10. React calls cleanup before running a replacement effect when dependencies change.
11. React calls cleanup when the component unmounts.
12. Not every effect needs a cleanup function.
13. Strict Mode performs an extra development-only setup-and-cleanup cycle to test effect correctness.
14. The goal is not to avoid using effects or cleanup; it is to understand when they are necessary.

### FINAL PRINCIPLE

**Rendering describes what should appear on the screen.**

**Event handlers respond to user actions.**

**Effects synchronise React with external systems.**

**Cleanup reverses or stops the work established by an effect when it is no longer needed.**

These four ideas form an important foundation for understanding React's effect system.


# REACT NOTES: UNDERSTANDING `useRef`x
## Understanding useRef, DOM References, Conditional Rendering, Render Phase, Commit Phase and useEffect

---

# PART 1: UNDERSTANDING useRef

## 1. What is useRef?

`useRef` is a React Hook that allows us to store a value that persists between renders without causing the component to re-render when that value changes.

Syntax:

```jsx
const myRef = useRef(initialValue);
```

Example:

```jsx
const count = useRef(0);
```

When we create this ref, React gives us an object that contains a property called `current`.

Conceptually, we can think of it like this:

```jsx
const count = {
    current: 0
};
```

This is a simplified illustration of the ref object.

### Understanding the two parts

- `count` is the ref object itself.
- `count.current` is the property that stores the actual value.

For example:

```jsx
const count = useRef(0);

console.log(count);
console.log(count.current);
```

The first console log gives us the ref object.

The second console log gives us the value stored inside its `current` property.

Initially:

```text
count.current = 0
```

## 2. How do we update a ref value?

We update a ref by assigning a new value to its `.current` property.

```jsx
const count = useRef(0);

count.current = 5;

console.log(count.current); // 5
```

We can also increment it:

```jsx
count.current++;
```

Or:

```jsx
count.current = count.current + 1;
```

Notice that we don't need a setter function like we do with `useState`.

### Important distinction

```jsx
const score = useRef(100);

score.current = 250;
```

The result:

```text
score.current = 250
```

But:

```text
score = ref object
```

The `score` variable is still the ref object. We only changed the value inside its `current` property.

---

# PART 2: THE TWO MAJOR DIFFERENCES BETWEEN useState AND useRef

Both `useState` and `useRef` preserve values between renders, but they behave differently.

## Difference 1: Re-rendering

### useState

When we update state using its setter function, React schedules a re-render.

```jsx
const [count, setCount] = useState(0);

function increase() {
    setCount(count + 1);
}
```

When `setCount` updates the state:

1. React receives the updated state.
2. React schedules a re-render.
3. React executes the component again.
4. React evaluates the JSX again.
5. The updated value can appear on the screen.

### useRef

When we update `.current`, React does not automatically schedule a re-render.

```jsx
const count = useRef(0);

function increase() {
    count.current++;
}
```

When we click a button that executes `increase()`:

1. The ref value increases.
2. The actual value stored in `.current` changes.
3. React does not automatically re-render.
4. The screen does not automatically display the new value.

## Difference 2: How we update the values

With state:

```jsx
const [name, setName] = useState("Caleb");

setName("Adelaja");
```

We use the setter function.

With refs:

```jsx
const name = useRef("Caleb");

name.current = "Adelaja";
```

We directly assign a new value to `.current`.

## Comparison table

| useState | useRef |
|---|---|
| Updating state schedules a re-render. | Updating `.current` does not schedule a re-render. |
| Uses a setter function. | Uses the `.current` property. |
| Used for data that affects the UI. | Useful for storing values that don't need to trigger rendering. |
| Preserves its value between renders. | Preserves its value between renders. |

---

# PART 3: WHY DOES {count.current} SOMETIMES CHANGE ON THE SCREEN?

This was one of our most important discussions.

Consider:

```jsx
const count = useRef(0);

return (
    <div>
        <h1>{count.current}</h1>

        <button onClick={() => count.current++}>
            Increase
        </button>
    </div>
);
```

You might ask:

"If count.current changes, why doesn't the h1 change?"

The reason is that React evaluates `{count.current}` when the component renders.

React does not continuously monitor the expression to check whether the ref value has changed.

### Let's follow what happens.

Initial render:

```text
count.current = 0
```

React evaluates:

```jsx
<h1>{count.current}</h1>
```

The screen displays:

```text
0
```

Now we click the button:

```jsx
count.current++;
```

Internally:

```text
count.current = 1
```

But React has not re-rendered.

Therefore:

- Actual ref value: 1
- Value displayed on screen: 0

The ref has changed, but the displayed UI has not been updated.

### What if something else causes a re-render?

Consider:

```jsx
const count = useRef(0);

const [name, setName] = useState("Caleb");

function increase() {
    count.current++;
}

return (
    <>
        <h1>{count.current}</h1>

        <button onClick={increase}>
            Increase Ref
        </button>

        <button onClick={() => setName("Adelaja")}>
            Change Name
        </button>

        <p>{name}</p>
    </>
);
```

Imagine this sequence:

1. Click Increase Ref three times.
2. `count.current` becomes 3.
3. The h1 still displays 0 because there has been no state update.
4. Click Change Name.
5. `setName("Adelaja")` schedules a re-render.
6. React executes the component again.
7. React reads the latest `count.current`, which is 3.
8. The h1 now displays 3.

**Important lesson:**

The ref did not cause the re-render. The state update caused the re-render.

The re-render simply allowed React to read the latest ref value.

---

# PART 4: UNDERSTANDING useEffect AND useRef TOGETHER

Consider:

```jsx
const count = useRef(0);

useEffect(() => {
    count.current++;
});

return <h1>{count.current}</h1>;
```

Notice that we didn't provide a dependency array.

Remember:

When no dependency array is provided, the effect runs after every committed render.

But this does NOT mean the effect itself causes a re-render.

### What happens?

Initial render:

```text
count.current = 0
```

The h1 displays 0.

After React commits the initial render, the effect runs:

```jsx
count.current++;
```

Now:

```text
count.current = 1
```

But React does not re-render because `.current` changed.

Therefore, the h1 continues displaying 0.

The effect will not run again until another render happens.

### What if we add state?

```jsx
const count = useRef(0);

const [name, setName] = useState("Caleb");

useEffect(() => {
    count.current++;
});

return (
    <>
        <h1>{count.current}</h1>

        <button onClick={() => setName("Adelaja")}>
            Change Name
        </button>
    </>
);
```

Now, when the button is clicked:

1. State changes.
2. React re-renders.
3. The h1 reads the latest ref value.
4. React commits the render.
5. The effect executes again.
6. The ref value increases again.

**Remember: useEffect runs because a render has happened. It does not independently cause a render just because it executes.**

---

# PART 5: ACCESSING DOM ELEMENTS WITH useRef

One of the most important practical applications of `useRef` is accessing DOM elements.

## 1. What is the DOM?

DOM means Document Object Model.

When the browser reads HTML, it creates a tree-like representation of the document.

For example:

```html
<div>
    <h1>Hello Caleb</h1>
    <input type="text">
    <button>Click me</button>
</div>
```

The browser represents these elements as objects in the DOM.

JavaScript can interact with these objects.

For example, in vanilla JavaScript:

```javascript
const input = document.querySelector("input");

input.focus();
```

This finds the input element and places the cursor inside it.

## 2. How React uses useRef to access DOM elements

React allows us to connect a ref object to an actual DOM element using the `ref` attribute.

Example:

```jsx
import { useRef } from "react";

function App() {
    const inputRef = useRef(null);

    return (
        <div>
            <input type="text" ref={inputRef} />
        </div>
    );
}
```

Let's understand the two important lines.

First:

```jsx
const inputRef = useRef(null);
```

We create a ref object.

Why do we use `null`?

Because initially, the input DOM element has not yet been attached to the ref.

Therefore:

```jsx
inputRef.current === null;
```

Second:

```jsx
<input type="text" ref={inputRef} />
```

We tell React to connect this ref to the actual input DOM element.

After React commits the DOM element, the ref's current property points to that input element.

Conceptually:

```jsx
inputRef.current = actualInputElement;
```

This is an illustration of React's behaviour, not code we manually write.

## 3. Using the ref to focus an input

```jsx
import { useRef } from "react";

function App() {
    const inputRef = useRef(null);

    function handleClick() {
        inputRef.current.focus();
    }

    return (
        <div>
            <input type="text" ref={inputRef} />

            <button onClick={handleClick}>
                Focus Input
            </button>
        </div>
    );
}
```

What happens?

1. React creates the input DOM element.
2. React attaches the ref to the input.
3. The user clicks the button.
4. `handleClick()` executes.
5. `inputRef.current` gives us the actual input element.
6. `.focus()` places the cursor inside the input.

Notice:

```jsx
inputRef.current.focus();
```

This does not cause React to re-render.

It simply interacts with the existing DOM element.

---

# PART 6: UNDERSTANDING REFS PASSED BETWEEN COMPONENTS

A ref can be created in a parent component and passed to another component.

For example:

### Parent component

```jsx
function Main() {
    const recipeSection = useRef(null);

    return (
        <Ingredients
            recipeSection={recipeSection}
        />
    );
}
```

### Child component

```jsx
function Ingredients(props) {
    return (
        <div ref={props.recipeSection}>
            <h3>Ready for recipe?</h3>
        </div>
    );
}
```

Notice:

```jsx
recipeSection={recipeSection}
```

The parent passes its ref object to the child as an ordinary prop.

Inside the child:

```jsx
props.recipeSection
```

gives us access to that same ref object.

Then:

```jsx
<div ref={props.recipeSection}>
```

connects the ref to the actual DOM div.

The parent can now access that DOM element using:

```jsx
recipeSection.current
```

### Important React version distinction

React 19 allows function components to receive `ref` as a regular prop.

In React 18 and earlier, a normal function component does not receive `ref` through its props. You would use `forwardRef` or pass the ref under an ordinary prop name, such as `recipeSection`.

For learning and clarity, passing it under an ordinary prop name is perfectly fine.

---

# PART 7: UNDERSTANDING CONDITIONAL RENDERING AND REFS

This is where we used your Chef Claude project to understand how refs work.

Consider:

```jsx
{ingredients.length >= 4 && (
    <div ref={props.recipeSection}>
        <h3>Ready for recipe?</h3>
        <p>Generate a recipe from your list of ingredients.</p>
    </div>
)}
```

What does this mean?

React evaluates:

```jsx
ingredients.length >= 4
```

If the condition is false, the div is not rendered.

If the condition is true, React renders the div.

### What happens to the ref?

Initially:

```jsx
recipeSection.current === null;
```

The div does not exist in the DOM yet.

Now imagine the user adds ingredients.

| Number of ingredients | Condition | Is the div rendered? | Ref current |
|---|---|---|---|
| 0 | false | No | null |
| 1 | false | No | null |
| 2 | false | No | null |
| 3 | false | No | null |
| 4 | true | Yes | Actual div element |

When the fourth ingredient is added, the condition becomes true.

React renders the div and then commits it to the DOM.

During the commit phase, React attaches the ref.

Conceptually:

```jsx
recipeSection.current = actualDivElement;
```

This assignment is performed by React, not manually by us.

### What if the condition becomes false again?

Suppose the user removes ingredients until there are only three.

The condition becomes false.

React removes the div from the DOM.

React also resets the attached DOM ref to:

```jsx
recipeSection.current = null;
```

This is another important behaviour of DOM refs.

**A DOM ref points to the actual element only while that element is mounted and attached.**

---

# PART 8: UNDERSTANDING RENDER PHASE AND COMMIT PHASE

This was the most important missing connection in our discussion.

React rendering and DOM updates happen in different stages.

## 1. Render phase

During the render phase, React executes your component and figures out what the UI should look like.

For example:

```jsx
function Main() {
    console.log("Component rendering");

    return (
        <div>
            <h1>Hello Caleb</h1>
        </div>
    );
}
```

React evaluates the component and prepares the result.

For conditional rendering:

```jsx
ingredients.length >= 4 && <div>Ready for recipe</div>
```

React evaluates the condition during this phase.

If it is true, React determines that the div should be part of the UI.

**Important:** React has not necessarily committed that DOM element yet.

## 2. Commit phase

During the commit phase, React applies the required changes to the actual DOM.

For example:

- React inserts new DOM elements.
- React updates existing DOM elements.
- React removes elements that are no longer needed.
- React attaches DOM refs to their elements.
- React clears refs for removed elements.

So when the conditional div is committed, React attaches the ref.

Now:

```jsx
recipeSection.current
```

contains the actual div element.

## 3. Effect phase

After React commits the changes, it runs the relevant `useEffect` callbacks.

This is why a DOM ref is normally available inside a `useEffect` after the element has been committed.

The general sequence is:

```text
STATE UPDATE
     |
     v
RENDER PHASE
     |
     |-- React executes components
     |-- React evaluates conditions
     |-- React determines the UI
     |
     v
COMMIT PHASE
     |
     |-- React updates the DOM
     |-- React attaches DOM refs
     |
     v
EFFECT PHASE
     |
     |-- Relevant useEffect callbacks execute
```

Note: This is a conceptual learning model. React can interrupt or restart rendering before committing, and `useEffect` runs after the commit, generally after the browser has had an opportunity to paint.

---

# PART 9: UNDERSTANDING DEPENDENCY ARRAYS WITH YOUR ACTUAL CODE

Consider your effect:

```jsx
React.useEffect(() => {
    inputRef.current.focus();

    if (
        recipe !== "" &&
        recipeSection.current !== null
    ) {
        recipeSection.current.scrollIntoView({
            behavior: "smooth"
        });
    }
}, [recipe]);
```

The dependency array is:

```jsx
[recipe]
```

This means:

- The effect runs after the initial mount.
- The effect runs again when `recipe` changes.
- The effect does not run again merely because `ingredients` changes.

### What happens when you add ingredients?

| Action | Main re-renders? | Does this effect run again? |
|---|---|---|
| Initial page load | Yes | Yes, initial mount |
| Add first ingredient | Yes | No |
| Add second ingredient | Yes | No |
| Add third ingredient | Yes | No |
| Add fourth ingredient | Yes | No |
| Generate recipe | Yes | Yes, because recipe changes |

Even though React evaluates the conditional rendering when you add the fourth ingredient, your effect does not run again because its dependency, `recipe`, has not changed.

This is a very important distinction:

**React can render and attach a ref without your particular useEffect running again.**

The effect only runs when its own dependency conditions require it.

---

# PART 10: FULL WALKTHROUGH OF YOUR CHEF CLAUDE PROJECT

Let's bring everything together.

You created:

```jsx
const [ingredients, setIngredients] = React.useState([]);

const [recipe, setRecipeShown] = React.useState("");

const [isLoading, setIsLoading] = React.useState(false);

const inputRef = React.useRef(null);

const buttonRef = React.useRef(null);

const recipeSection = React.useRef(null);
```

You have three state variables and three refs.

### Your state variables

1. `ingredients`: Stores the ingredients entered by the user.
2. `recipe`: Stores the generated recipe.
3. `isLoading`: Tracks whether the recipe is being generated.

Updating these states can cause `Main` to re-render.

### Your refs

1. `inputRef`: Points to your input DOM element.
2. `buttonRef`: Points to your Add Ingredient button DOM element.
3. `recipeSection`: Points to the div containing the Ready for recipe section when that div is mounted.

### Step 1: Initial page load

All your refs initially have:

```jsx
inputRef.current === null;

buttonRef.current === null;

recipeSection.current === null;
```

React renders the page and attaches the input and button refs.

The recipe section does not exist because there are no ingredients.

Your effect runs after the initial commit:

```jsx
React.useEffect(() => {
    inputRef.current.focus();

    if (recipe !== "" && recipeSection.current !== null) {
        recipeSection.current.scrollIntoView({
            behavior: "smooth"
        });
    }
}, [recipe]);
```

The input receives focus.

The scrolling condition is false.

### Step 2: Adding the first, second and third ingredients

Your form executes:

```jsx
setIngredients((prevIngredient) => {
    return [...prevIngredient, newIngredient];
});
```

Each state update schedules a re-render.

React evaluates:

```jsx
ingredients.length >= 4
```

The condition is false.

Therefore, the recipe section div is not rendered.

The `recipeSection.current` remains null.

Your effect does not run again because `recipe` has not changed.

### Step 3: Adding the fourth ingredient

The ingredients array now has four items.

React renders `Main` again.

Inside `Ingredients`, React evaluates:

```jsx
ingredients.length >= 4
```

The condition is now true.

React renders the recipe section div.

During the commit phase, React attaches the ref to that div.

Conceptually:

```jsx
recipeSection.current = actualDivElement;
```

Now the ref points to the actual DOM element.

However, your effect still does not run again because `recipe` has not changed.

### Step 4: Clicking Get a recipe

Your button:

```jsx
<button onClick={props.handleRecipe}>
    Get a recipe
</button>
```

calls the function passed from `Main`.

Your function:

```jsx
const handleRecipe = async function() {
    inputRef.current.disabled = true;

    buttonRef.current.disabled = true;

    setIsLoading(true);

    try {
        const generateRecipe =
            await getRecipeFromGemini(ingredients);

        setRecipeShown(generateRecipe);

    } finally {
        setIsLoading(false);
    }
};
```

What happens?

1. The input is disabled.
2. The Add Ingredient button is disabled.
3. Loading state becomes true.
4. React schedules a render.
5. The API request runs.
6. The generated recipe is received.
7. `setRecipeShown(generateRecipe)` updates recipe state.
8. React schedules another render.

### Step 5: Your useEffect finally runs again

Your effect watches:

```jsx
[recipe]
```

Now the recipe has changed.

After React commits the render, your effect runs.

First:

```jsx
inputRef.current.focus();
```

Then:

```jsx
if (recipe !== "" && recipeSection.current !== null)
```

Both conditions are true.

Therefore:

```jsx
recipeSection.current.scrollIntoView({
    behavior: "smooth"
});
```

The page smoothly scrolls to the referenced div.

**The button did not change the ref. The button started the recipe-generation process. State updates caused rendering, React attached the ref when the conditional div was mounted, and the later recipe state change caused your effect to run and use that ref.**

---

# PART 11: IMPORTANT THINGS TO REMEMBER

1. `useRef` creates a ref object with a `.current` property.

2. Updating `.current` does not automatically cause a re-render.

3. A ref object persists between renders.

4. React evaluates conditional rendering during the render phase.

5. React attaches DOM refs during the commit phase.

6. If a conditional element is not rendered, its DOM ref is null.

7. When the conditional element is mounted and committed, its ref points to the DOM element.

8. When that element is removed, React clears its DOM ref back to null.

9. `useEffect` runs after a commit when its dependency conditions require it.

10. An effect without a dependency array runs after every committed render.

11. An effect with an empty dependency array runs after the initial mount (with an additional development-only setup/cleanup cycle in React Strict Mode).

12. An effect with `[recipe]` runs after the initial mount and again when `recipe` changes.

13. React can render a component and attach refs even when a particular effect does not run again.

14. A state update can cause a render that allows React to display the latest ref value, but the ref itself did not trigger that render.

---

# FINAL CONCEPT TO REMEMBER

There are four different things you must never confuse:

**1. Changing a ref**

```jsx
count.current++;
```

Changes the stored value. Does not automatically trigger a render.

**2. Updating state**

```jsx
setCount(1);
```

Schedules a re-render.

**3. Rendering a conditional element**

```jsx
ingredients.length >= 4 && <div>Ready</div>
```

React evaluates the condition during rendering.

**4. Attaching a DOM ref**

```jsx
<div ref={recipeSection}>
```

React attaches the actual DOM element to `recipeSection.current` during the commit phase.

And finally:

```jsx
useEffect(() => {
    // Work with the committed DOM
}, [recipe]);
```

The effect runs after a commit when its dependencies require it.

---

**MY FINAL ADVICE:**

Whenever you are confused about React, ask yourself these questions:

- What caused this render?
- What did React evaluate during rendering?
- What changed in the actual DOM during the commit?
- Was the ref attached or detached?
- Did the dependencies of my effect change?
- What value is stored in `.current` right now?

If you can answer these questions, you will become much better at tracing React applications instead of simply guessing what React is doing.

Keep this note as a reference while learning React Hooks.
