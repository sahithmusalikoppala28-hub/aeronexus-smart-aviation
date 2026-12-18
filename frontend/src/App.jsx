import React from 'react';
import Layout from './components/Layout';
import PassengerChatbot from './components/PassengerChatbot';
import { AeroNexusProvider, useAeroNexus } from './context/AeroNexusContext';
import AgentsPage from './pages/AgentsPage';
import BaggagePage from './pages/BaggagePage';
import CrewPage from './pages/CrewPage';
import DashboardPage from './pages/DashboardPage';
import DisruptionsPage from './pages/DisruptionsPage';
import FlightDetailsPage from './pages/FlightDetailsPage';
import FlightsPage from './pages/FlightsPage';
import GatesPage from './pages/GatesPage';
import NotificationsPage from './pages/NotificationsPage';
import PassengersPage from './pages/PassengersPage';
import RecoveryPage from './pages/RecoveryPage';
import ReportsPage from './pages/ReportsPage';

function PageRouter() {
  const { activePage } = useAeroNexus();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'flights':
      return <FlightsPage />;
    case 'flight-details':
      return <FlightDetailsPage />;
    case 'disruptions':
      return <DisruptionsPage />;
    case 'agents':
      return <AgentsPage />;
    case 'recovery':
      return <RecoveryPage />;
    case 'passengers':
      return <PassengersPage />;
    case 'gates':
      return <GatesPage />;
    case 'baggage':
      return <BaggagePage />;
    case 'crew':
      return <CrewPage />;
    case 'notifications':
      return <NotificationsPage />;
    case 'reports':
      return <ReportsPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <AeroNexusProvider>
      <Layout>
        <PageRouter />
      </Layout>
      <PassengerChatbot />
    </AeroNexusProvider>
  );
}
