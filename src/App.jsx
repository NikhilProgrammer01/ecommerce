import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <button
        onClick={() => setCount((c) => c + 1)}
        style={{ padding: '12px 24px', fontSize: '16px', cursor: 'pointer' }}
      >
        Click me
      </button>
      <p>Count: {count}</p>
    </div>
  )
}

export default App
