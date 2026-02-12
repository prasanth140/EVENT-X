import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import EventCard from './components/EventCard';
import TicketModal from './components/TicketModal';
import AdminDashboard from './components/AdminDashboard';
import AdminEventDetail from './components/AdminEventDetail';
import Auth from './components/Auth';
import CreateEvent from './components/CreateEvent';
import PaymentModal from './components/RazorpayModal'; 
import { Event, ViewMode, Attendee, User, SubEvent } from './types';
import { Search, X, Calendar, Clock, MapPin, School, ArrowLeft, Filter } from 'lucide-react';
import * as StorageService from './services/storage';
import * as EmailService from './services/email';

const App: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.USER_HOME);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Registration Flow State
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedSubEvent, setSelectedSubEvent] = useState<SubEvent | null>(null);
  const [registrationData, setRegistrationData] = useState({ 
    name: '', email: '', collegeName: '', department: '', year: '', mobile: '' 
  });
  
  // Payment State
  const [showPayment, setShowPayment] = useState(false);
  const [confirmedAttendee, setConfirmedAttendee] = useState<Attendee | null>(null);

  // Search/Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('All');

  // Initialization
  useEffect(() => {
    StorageService.initializeStorage();
    loadEvents();
  }, []);

  const loadEvents = () => {
    setEvents(StorageService.getEvents());
  };

  // --- Handlers ---

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
        setCurrentView(ViewMode.ADMIN_DASHBOARD);
    } else {
        setCurrentView(ViewMode.USER_HOME);
    }
    // Pre-fill registration data
    setRegistrationData({
        name: user.name,
        email: user.email,
        collegeName: user.collegeName || '',
        department: user.department || '',
        year: user.year || '1st',
        mobile: user.mobile || ''
    });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(ViewMode.USER_HOME);
    setSelectedEvent(null);
  };

  const handleNavigate = (view: ViewMode) => {
    // Basic Auth Guard for Protected Routes
    if ((view === ViewMode.ADMIN_DASHBOARD || view === ViewMode.ADMIN_EVENT_EDIT) && (!currentUser || currentUser.role !== 'admin')) {
        setCurrentView(ViewMode.AUTH_ADMIN_LOGIN);
        return;
    }
    if (view === ViewMode.USER_CREATE_EVENT && !currentUser) {
        setCurrentView(ViewMode.AUTH_LOGIN);
        return;
    }

    setCurrentView(view);
    if (view === ViewMode.USER_HOME || view === ViewMode.ADMIN_DASHBOARD) {
        setSelectedEvent(null);
    }
  };

  const handleViewEventDetails = (event: Event) => {
    setSelectedEvent(event);
    setCurrentView(ViewMode.USER_FEST_DETAILS);
  };

  const handleAdminSelectEvent = (event: Event) => {
    setSelectedEvent(event);
    setCurrentView(ViewMode.ADMIN_EVENT_EDIT);
  };

  const handleRegisterClick = (event: Event, subEvent: SubEvent) => {
    if (!currentUser) {
        setCurrentView(ViewMode.AUTH_LOGIN);
        return;
    }
    setSelectedEvent(event);
    setSelectedSubEvent(subEvent);
    setIsRegistering(true);
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubEvent) return;
    
    if (selectedSubEvent.fee > 0) {
        setIsRegistering(false);
        setShowPayment(true);
    } else {
        completeRegistration();
    }
  };

  const completeRegistration = async () => {
    if (!selectedEvent || !selectedSubEvent) return;

    const newAttendee: Attendee = {
        id: Date.now().toString(),
        name: registrationData.name,
        email: registrationData.email,
        collegeName: registrationData.collegeName,
        department: registrationData.department,
        year: registrationData.year,
        mobile: registrationData.mobile,
        ticketCode: `${selectedEvent.title.substring(0, 3).toUpperCase()}-${selectedSubEvent.title.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
        registeredAt: new Date().toISOString(),
        status: 'confirmed',
        subEventId: selectedSubEvent.id,
        subEventTitle: selectedSubEvent.title,
        eventId: selectedEvent.id,
        ticketSent: false
    };

    StorageService.saveRegistration(selectedEvent.id, newAttendee);
    loadEvents(); // Reload state
    
    // 1. Notify Organizer via SMTP
    await EmailService.notifyOrganizer(selectedEvent, selectedSubEvent, newAttendee);

    // Find updated event to show correct slot count in UI immediately if we stayed on page (though we usually show success modal)
    setConfirmedAttendee(newAttendee);
    setIsRegistering(false);
    setShowPayment(false);
  };

  const handleUpdateEvent = (updatedEvent: Event) => {
    StorageService.saveEvent(updatedEvent);
    loadEvents();
    setSelectedEvent(updatedEvent);
  };

  // --- Render Helpers ---

  const renderUserHome = () => {
    const filteredEvents = events.filter(e => {
        const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.collegeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesType = eventTypeFilter === 'All' || e.eventType === eventTypeFilter;
        
        return matchesSearch && matchesType;
    });

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
                    Campus Events
                </h1>
                <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8">
                    Discover symposiums, cultural fests, and workshops happening across colleges.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
                    <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                            placeholder="Search events..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="relative min-w-[150px]">
                        <select 
                            className="block w-full pl-3 pr-10 py-3 border border-gray-300 rounded-full leading-5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm appearance-none"
                            value={eventTypeFilter}
                            onChange={(e) => setEventTypeFilter(e.target.value)}
                        >
                            <option value="All">All Types</option>
                            <option value="Symposium">Symposium</option>
                            <option value="Hackathon">Hackathon</option>
                            <option value="Workshop">Workshop</option>
                            <option value="Cultural">Cultural</option>
                            <option value="Technical">Technical</option>
                        </select>
                         <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Filter className="h-4 w-4 text-gray-400" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEvents.map(event => (
                    <EventCard 
                        key={event.id} 
                        event={event} 
                        onViewDetails={handleViewEventDetails}
                    />
                ))}
                {filteredEvents.length === 0 && (
                    <div className="col-span-full text-center py-12">
                        <p className="text-gray-500 text-lg">No fests found matching your criteria.</p>
                        <button 
                            onClick={() => {setSearchQuery(''); setEventTypeFilter('All');}}
                            className="mt-4 text-primary-600 hover:text-primary-800 font-medium"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
  };

  const renderFestDetails = () => {
    if (!selectedEvent) return null;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <button onClick={() => setCurrentView(ViewMode.USER_HOME)} className="mb-6 text-gray-500 hover:text-gray-900 font-medium flex items-center transition-colors">
                <ArrowLeft className="w-4 h-4 mr-1" /> Back to Fests
            </button>
            
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
                <div className="relative h-64 md:h-80">
                    <img src={selectedEvent.imageUrl} alt={selectedEvent.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end">
                        <div className="p-8 text-white w-full">
                            <div className="flex items-center text-sm font-semibold bg-white/20 backdrop-blur-md px-3 py-1 rounded-full w-fit mb-3">
                                <School className="w-4 h-4 mr-2" />
                                {selectedEvent.collegeName}
                            </div>
                            <h1 className="text-3xl md:text-5xl font-bold mb-2">{selectedEvent.title}</h1>
                            <div className="flex flex-col md:flex-row gap-4 mt-4 text-white/90">
                                <span className="flex items-center"><Calendar className="w-4 h-4 mr-2" /> {new Date(selectedEvent.date).toLocaleDateString()}</span>
                                <span className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> {selectedEvent.location}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold text-gray-900">About the Fest</h2>
                        <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                            {selectedEvent.eventType}
                        </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed text-lg">{selectedEvent.description}</p>
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">Organizer Contact</h4>
                        <p className="text-gray-600 text-sm">{selectedEvent.organizerName} | {selectedEvent.organizerEmail}</p>
                    </div>
                </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-6 px-2">Events & Competitions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedEvent.subEvents.map(subEvent => {
                    const isFull = subEvent.registeredCount >= subEvent.slots;
                    return (
                        <div key={subEvent.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow flex flex-col">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-xl font-bold text-gray-900">{subEvent.title}</h3>
                                <div className="text-right">
                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                        subEvent.fee === 0 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                                    }`}>
                                        {subEvent.fee === 0 ? 'Free' : `₹${subEvent.fee}`}
                                    </span>
                                </div>
                            </div>
                            
                            <p className="text-gray-600 mb-4 flex-grow">{subEvent.description}</p>
                            
                            <div className="space-y-2 mb-6 text-sm text-gray-500">
                                <div className="flex items-center">
                                    <Clock className="w-4 h-4 mr-2" /> {subEvent.time}
                                </div>
                                <div className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-2" /> {subEvent.venue}
                                </div>
                                <div className="flex items-center">
                                    <div className="w-full bg-gray-200 rounded-full h-2 mr-2 max-w-[100px]">
                                        <div 
                                            className="bg-primary-500 h-2 rounded-full" 
                                            style={{width: `${Math.min(100, (subEvent.registeredCount / subEvent.slots) * 100)}%`}}
                                        ></div>
                                    </div>
                                    <span>{subEvent.slots - subEvent.registeredCount} slots left</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => handleRegisterClick(selectedEvent, subEvent)}
                                disabled={isFull}
                                className={`w-full py-3 rounded-lg font-bold text-sm transition-colors ${
                                    isFull 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                    : 'bg-primary-600 text-white hover:bg-primary-700'
                                }`}
                            >
                                {isFull ? 'Registration Closed' : 'Register Now'}
                            </button>
                        </div>
                    );
                })}
                {selectedEvent.subEvents.length === 0 && (
                    <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                        <p className="text-gray-500">No events listed yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
  };

  return (
    <Layout currentView={currentView} onNavigate={handleNavigate} currentUser={currentUser} onLogout={handleLogout}>
      
      {currentView === ViewMode.AUTH_LOGIN && <Auth mode="login" onLogin={handleLogin} onSwitchMode={(m) => setCurrentView(m === 'signup' ? ViewMode.AUTH_SIGNUP : m === 'admin-login' ? ViewMode.AUTH_ADMIN_LOGIN : ViewMode.AUTH_LOGIN)} />}
      {currentView === ViewMode.AUTH_SIGNUP && <Auth mode="signup" onLogin={handleLogin} onSwitchMode={(m) => setCurrentView(m === 'login' ? ViewMode.AUTH_LOGIN : ViewMode.AUTH_SIGNUP)} />}
      {currentView === ViewMode.AUTH_ADMIN_LOGIN && <Auth mode="admin-login" onLogin={handleLogin} onSwitchMode={(m) => setCurrentView(ViewMode.AUTH_LOGIN)} />}

      {currentView === ViewMode.USER_HOME && renderUserHome()}
      {currentView === ViewMode.USER_FEST_DETAILS && renderFestDetails()}
      
      {currentView === ViewMode.USER_CREATE_EVENT && currentUser && (
        <CreateEvent 
            currentUser={currentUser}
            onEventCreated={() => {
                loadEvents();
                setCurrentView(ViewMode.USER_HOME);
            }}
            onCancel={() => setCurrentView(ViewMode.USER_HOME)}
        />
      )}

      {currentView === ViewMode.ADMIN_DASHBOARD && (
        <AdminDashboard 
            events={events} 
            onSelectEvent={handleAdminSelectEvent} 
            onCreateEvent={() => alert("Admins can manage, but typically Students create events in this workflow.")}
            onRefreshData={loadEvents}
        />
      )}
      
      {currentView === ViewMode.ADMIN_EVENT_EDIT && selectedEvent && (
        <AdminEventDetail 
            event={selectedEvent} 
            onBack={() => setCurrentView(ViewMode.ADMIN_DASHBOARD)}
            onUpdateEvent={handleUpdateEvent}
        />
      )}

      {/* Registration Modal Overlay */}
      {isRegistering && selectedEvent && selectedSubEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl relative my-8 animate-in zoom-in-95 duration-200">
                <button 
                    onClick={() => setIsRegistering(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>
                
                <h2 className="text-2xl font-bold mb-1">Event Registration</h2>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mb-6">
                    <p className="font-semibold text-blue-800">{selectedSubEvent.title}</p>
                    <p className="text-sm text-blue-600">at {selectedEvent.title} ({selectedEvent.collegeName})</p>
                </div>
                
                <form onSubmit={handleProceedToPayment} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <input 
                                required
                                type="text" 
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 border p-2.5"
                                value={registrationData.name}
                                onChange={e => setRegistrationData({...registrationData, name: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input 
                                required
                                type="email" 
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 border p-2.5"
                                value={registrationData.email}
                                onChange={e => setRegistrationData({...registrationData, email: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">College Name</label>
                            <input 
                                required
                                type="text" 
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 border p-2.5"
                                value={registrationData.collegeName}
                                onChange={e => setRegistrationData({...registrationData, collegeName: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile No</label>
                            <input 
                                required
                                type="tel" 
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 border p-2.5"
                                value={registrationData.mobile}
                                onChange={e => setRegistrationData({...registrationData, mobile: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                            <input 
                                required
                                type="text" 
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 border p-2.5"
                                value={registrationData.department}
                                onChange={e => setRegistrationData({...registrationData, department: e.target.value})}
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                            <select
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 border p-2.5 bg-white"
                                value={registrationData.year}
                                onChange={e => setRegistrationData({...registrationData, year: e.target.value})}
                            >
                                <option value="1st">1st Year</option>
                                <option value="2nd">2nd Year</option>
                                <option value="3rd">3rd Year</option>
                                <option value="4th">4th Year</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-500 mt-4 mb-4">
                        <div className="flex justify-between mb-2">
                            <span>Registration Fee</span>
                            <span>{selectedSubEvent.fee === 0 ? 'Free' : `₹${selectedSubEvent.fee}`}</span>
                        </div>
                        <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2">
                            <span>Total Payable</span>
                            <span>{selectedSubEvent.fee === 0 ? 'Free' : `₹${selectedSubEvent.fee}`}</span>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
                    >
                        {selectedSubEvent.fee > 0 ? 'Proceed to Payment' : 'Confirm Registration'}
                    </button>
                </form>
            </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && selectedEvent && selectedSubEvent && (
        <PaymentModal 
            amount={selectedSubEvent.fee} 
            title={selectedSubEvent.title}
            upiMobile={selectedEvent.upiMobile}
            organizerName={selectedEvent.organizerName}
            onSuccess={completeRegistration}
            onClose={() => setShowPayment(false)}
        />
      )}

      {/* Confirmed Ticket Modal */}
      {confirmedAttendee && selectedEvent && (
        <TicketModal 
            event={selectedEvent} 
            attendee={confirmedAttendee} 
            onClose={() => setConfirmedAttendee(null)} 
        />
      )}
    </Layout>
  );
};

export default App;