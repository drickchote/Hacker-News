import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const STORYLIST_URL = "https://hacker-news.firebaseio.com/v0/topstories.json?print=pretty"
const BATCH_SIZE = 10

interface StoryProps {
  id: number
  title: string
}

interface PaginationProps {
  page: number
  setPage: (page: number | ((prev: number) => number)) => void
  disabled: boolean
}

const Pagination = ({setPage, disabled}: PaginationProps) => {

  const ShowMoreStories = useCallback(() => {
    setPage((prev: number) => prev + 1)
  }, [setPage])
  return (
    <div>
      <button onClick={ShowMoreStories} disabled={disabled}>Show More Stories</button>
    </div>
  )
}

interface StoryListProps {
  storyDetailsList: StoryProps[]
}

const StoryList = ({storyDetailsList}: StoryListProps) => {
  return (
    <div>
      {storyDetailsList.map((story: StoryProps) => <p key={story.id}>{story.title}</p>)}
    </div>
  )
}

function App() {

  const [stories, setStories] = useState<number[]>([])
  const [storyDetailsList, setStoryDetailsList] = useState<StoryProps[]>([])

  const [page, setPage] = useState<number>(0)


  async function getStories(){
    const response = await fetch(STORYLIST_URL)

    const data = await response.json()
    setStories(data)
  }

  function generateDetailUrl(id: number){
    return `https://hacker-news.firebaseio.com/v0/item/${id}.json`
  }

  const getStoryDetail = useCallback(async (id: number) => {

    const url = generateDetailUrl(id)

    const response = await fetch(url)
    const story = await response.json()

    return story
  }, [])

  useEffect(() => {
    getStories()
  }, [])
  

useEffect(() => {
  if (stories.length === 0) return;  
  async function fetchStories() {
    const start = page * BATCH_SIZE
    const end = start + BATCH_SIZE
    const newStories = stories.slice(start, end)
    const newStoryDetails = await Promise.all(newStories.map(getStoryDetail))
    
    if (page === 0) {
      setStoryDetailsList(newStoryDetails)
    } else {
      setStoryDetailsList(current => [...current, ...newStoryDetails])
    }
  }
  fetchStories()
}, [stories, page, getStoryDetail])

  const isLastPage = useMemo(() => {
    if (stories.length === 0) return true
    return (page + 1) * BATCH_SIZE >= stories.length
  }, [stories.length, page])


  return (
    <main>
      <StoryList storyDetailsList={storyDetailsList} />
      <Pagination page={page} setPage={setPage} disabled={isLastPage}/>
    </main>
  )
}

export default App
