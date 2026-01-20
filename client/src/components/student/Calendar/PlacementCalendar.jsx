import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-calendar/dist/Calendar.css';
import '../../../styles/PlacementCalendar.css';

const PlacementCalendar = () => {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/jobs`);
      
      const jobEvents = response.data.jobs
        .filter(job => job.dateOfVisit)
        .map(job => {
          // Parse date without timezone conversion
          const visitDate = new Date(job.dateOfVisit);
          // Get date in local timezone format (YYYY-MM-DD)
          const localDate = new Date(visitDate.getTime() - visitDate.getTimezoneOffset() * 60000)
            .toISOString()
            .split('T')[0];
          
          return {
            date: localDate,
            company: job.companyName,
            type: 'Campus Visit',
            title: job.title,
            jobId: job._id,
            originalDate: job.dateOfVisit,
          };
        });

      console.log('Calendar events:', jobEvents);
      setEvents(jobEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Error loading calendar events');
    } finally {
      setLoading(false);
    }
  };

  const hasEvent = (date) => {
    // Format date to YYYY-MM-DD in local timezone
    const dateStr = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
    return events.some(event => event.date === dateStr);
  };

  const getEventsForDate = (date) => {
    const dateStr = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
    return events.filter(event => event.date === dateStr);
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month' && hasEvent(date)) {
      return 'has-event';
    }
    return null;
  };

  const getUpcomingEvents = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
    
    return events
      .filter(event => event.date >= todayStr)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5);
  };

  const formatDisplayDate = (dateStr) => {
    // Parse the date string and format for display
    const [year, month, day] = dateStr.split('-');
    const displayDate = new Date(year, month - 1, day);
    return displayDate.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return <div className="calendar-container"><p>Loading calendar...</p></div>;
  }

  const upcomingEvents = getUpcomingEvents();

  return (
    <div className="calendar-container">
      <h1>Placement Calendar</h1>
      <p className="calendar-subtitle">Track company visits and interview schedules</p>

      <div className="calendar-wrapper">
        <Calendar
          onChange={setDate}
          value={date}
          tileClassName={tileClassName}
        />

        <div className="calendar-events">
          <h2>Events on {date.toLocaleDateString()}</h2>
          {getEventsForDate(date).length > 0 ? (
            <div className="event-list">
              {getEventsForDate(date).map((event, index) => (
                <div key={index} className="event-item">
                  <h3>{event.company}</h3>
                  <p>{event.title}</p>
                  <span className="event-type">{event.type}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-events">No events scheduled for this date</p>
          )}
        </div>
      </div>

      {upcomingEvents.length > 0 ? (
        <div className="upcoming-events">
          <h2>Upcoming Events</h2>
          <div className="event-list">
            {upcomingEvents.map((event, index) => (
              <div key={index} className="event-card">
                <div className="event-date">
                  {formatDisplayDate(event.date)}
                </div>
                <div className="event-details">
                  <h3>{event.company}</h3>
                  <p>{event.title}</p>
                  <span className="event-type-badge">{event.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="no-events-message">
          <p>📅 No upcoming placement events scheduled yet.</p>
          <p className="text-muted">Company visit dates will appear here when added by admin.</p>
        </div>
      )}
    </div>
  );
};

export default PlacementCalendar;