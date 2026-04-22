import { useState, useEffect } from 'react'
import './App.css'

interface CountdownEvent {
  id: string
  title: string
  targetDate: string
  targetTime: string
  category: 'birthday' | 'anniversary' | 'holiday' | 'exam' | 'meeting' | 'other'
  color: string
  repeat: boolean
  notes: string
}

const categories = [
  { value: 'birthday', label: '生日', icon: '🎂', color: '#f472b6' },
  { value: 'anniversary', label: '纪念日', icon: '💕', color: '#f87171' },
  { value: 'holiday', label: '节日', icon: '🎉', color: '#fbbf24' },
  { value: 'exam', label: '考试', icon: '📚', color: '#60a5fa' },
  { value: 'meeting', label: '会议', icon: '💼', color: '#a78bfa' },
  { value: 'other', label: '其他', icon: '📌', color: '#94a3b8' },
]

function App() {
  const [events, setEvents] = useState<CountdownEvent[]>([])
  const [title, setTitle] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [targetTime, setTargetTime] = useState('00:00')
  const [category, setCategory] = useState<CountdownEvent['category']>('other')
  const [repeat, setRepeat] = useState(false)
  const [notes, setNotes] = useState('')
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const saved = localStorage.getItem('countdownEvents')
    if (saved) {
      setEvents(JSON.parse(saved))
    }

    const timer = setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem('countdownEvents', JSON.stringify(events))
  }, [events])

  const calculateTimeLeft = (targetDate: string, targetTime: string): {
    days: number
    hours: number
    minutes: number
    seconds: number
    total: number
    isOverdue: boolean
  } => {
    const target = new Date(`${targetDate}T${targetTime}`)
    const diff = target.getTime() - now.getTime()
    
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: diff, isOverdue: true }
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    return { days, hours, minutes, seconds, total: diff, isOverdue: false }
  }

  const addEvent = () => {
    if (!title || !targetDate) return

    const categoryInfo = categories.find(c => c.value === category)
    const newEvent: CountdownEvent = {
      id: Date.now().toString(),
      title,
      targetDate,
      targetTime,
      category,
      color: categoryInfo?.color || '#94a3b8',
      repeat,
      notes
    }

    setEvents([...events, newEvent])
    setTitle('')
    setTargetDate('')
    setTargetTime('00:00')
    setCategory('other')
    setRepeat(false)
    setNotes('')
  }

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id))
  }

  const getSortedEvents = () => {
    return [...events].sort((a, b) => {
      const timeA = calculateTimeLeft(a.targetDate, a.targetTime).total
      const timeB = calculateTimeLeft(b.targetDate, b.targetTime).total
      return timeA - timeB
    })
  }

  const getCategoryLabel = (cat: string) => {
    return categories.find(c => c.value === cat)?.label || '其他'
  }

  const getCategoryIcon = (cat: string) => {
    return categories.find(c => c.value === cat)?.icon || '📌'
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }

  const getWeekday = (dateStr: string) => {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const date = new Date(dateStr)
    return weekdays[date.getDay()]
  }

  return (
    <div className="app">
      <header className="header">
        <h1>倒数日</h1>
        <p>记录重要日子，倒计时美好时刻</p>
      </header>

      <div className="input-section">
        <h2>添加新事件</h2>
        <div className="input-grid">
          <div className="input-group">
            <label>事件名称</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：生日、考试..."
            />
          </div>
          <div className="input-group">
            <label>目标日期</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>目标时间</label>
            <input
              type="time"
              value={targetTime}
              onChange={(e) => setTargetTime(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>分类</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CountdownEvent['category'])}
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="input-group checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={repeat}
              onChange={(e) => setRepeat(e.target.checked)}
            />
            <span>每年重复</span>
          </label>
        </div>
        <div className="input-group">
          <label>备注</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="添加备注信息..."
            rows={2}
          />
        </div>
        <button className="btn-primary" onClick={addEvent}>
          添加事件
        </button>
      </div>

      {events.length > 0 && (
        <div className="events-section">
          <h2>我的倒数日</h2>
          <div className="events-grid">
            {getSortedEvents().map((event) => {
              const timeLeft = calculateTimeLeft(event.targetDate, event.targetTime)
              const isOverdue = timeLeft.isOverdue

              return (
                <div
                  key={event.id}
                  className={`event-card ${isOverdue ? 'overdue' : ''}`}
                  style={{ '--event-color': event.color } as React.CSSProperties}
                >
                  <div className="event-header">
                    <span className="event-category">
                      {getCategoryIcon(event.category)} {getCategoryLabel(event.category)}
                    </span>
                    <button
                      className="btn-delete"
                      onClick={() => deleteEvent(event.id)}
                    >
                      删除
                    </button>
                  </div>
                  <div className="event-title">{event.title}</div>
                  <div className="event-date">
                    {formatDate(event.targetDate)} {getWeekday(event.targetDate)} {event.targetTime}
                    {event.repeat && <span className="repeat-badge">每年</span>}
                  </div>
                  
                  {!isOverdue ? (
                    <div className="countdown-display">
                      <div className="countdown-item">
                        <span className="countdown-value">{timeLeft.days}</span>
                        <span className="countdown-label">天</span>
                      </div>
                      <div className="countdown-item">
                        <span className="countdown-value">{String(timeLeft.hours).padStart(2, '0')}</span>
                        <span className="countdown-label">时</span>
                      </div>
                      <div className="countdown-item">
                        <span className="countdown-value">{String(timeLeft.minutes).padStart(2, '0')}</span>
                        <span className="countdown-label">分</span>
                      </div>
                      <div className="countdown-item">
                        <span className="countdown-value">{String(timeLeft.seconds).padStart(2, '0')}</span>
                        <span className="countdown-label">秒</span>
                      </div>
                    </div>
                  ) : (
                    <div className="overdue-message">
                      已过期
                    </div>
                  )}
                  
                  {event.notes && (
                    <div className="event-notes">{event.notes}</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {events.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <p>还没有添加任何事件</p>
          <p className="empty-hint">点击上方按钮添加您的第一个倒数日</p>
        </div>
      )}
    </div>
  )
}

export default App
