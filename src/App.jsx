import React from 'react';
import AppShell from './components/AppShell.jsx';
import { TravelProvider, useTravel } from './context/TravelContext.jsx';
import ArrivalStationsScreen from './pages/ArrivalStationsScreen.jsx';
import BusResultsScreen from './pages/BusResultsScreen.jsx';
import DateTransportScreen from './pages/DateTransportScreen.jsx';
import DepartureStationsScreen from './pages/DepartureStationsScreen.jsx';
import DestinationAreaScreen from './pages/DestinationAreaScreen.jsx';
import ErrorRecoveryScreen from './pages/ErrorRecoveryScreen.jsx';
import HelpScreen from './pages/HelpScreen.jsx';
import HomeScreen from './pages/HomeScreen.jsx';
import JourneyConfirmScreen from './pages/JourneyConfirmScreen.jsx';
import JourneyDetailsScreen from './pages/JourneyDetailsScreen.jsx';
import LanguagePreviewScreen from './pages/LanguagePreviewScreen.jsx';
import LocationConfirmScreen from './pages/LocationConfirmScreen.jsx';
import MyJourneysScreen from './pages/MyJourneysScreen.jsx';
import SettingsScreen from './pages/SettingsScreen.jsx';
import SpeechDetectionScreen from './pages/SpeechDetectionScreen.jsx';
import SplashScreen from './pages/SplashScreen.jsx';
import SuccessSummaryScreen from './pages/SuccessSummaryScreen.jsx';
import TrainResultsScreen from './pages/TrainResultsScreen.jsx';
import VoiceAssistantScreen from './pages/VoiceAssistantScreen.jsx';
import WelcomeLanguageScreen from './pages/WelcomeLanguageScreen.jsx';

const BOTTOM_NAV_SCREENS = new Set(['home', 'my-journeys', 'help', 'settings']);

function ScreenRouter() {
  const { screen } = useTravel();

  const renderScreen = () => {
    switch (screen) {
      case 'splash':
        return <SplashScreen />;
      case 'language':
        return <WelcomeLanguageScreen />;
      case 'home':
        return <HomeScreen />;
      case 'voice':
        return <VoiceAssistantScreen />;
      case 'speech-detection':
        return <SpeechDetectionScreen />;
      case 'location-confirm':
        return <LocationConfirmScreen />;
      case 'destination-area':
        return <DestinationAreaScreen />;
      case 'arrival-stations':
        return <ArrivalStationsScreen />;
      case 'departure-stations':
        return <DepartureStationsScreen />;
      case 'date-transport':
        return <DateTransportScreen />;
      case 'train-results':
        return <TrainResultsScreen />;
      case 'bus-results':
        return <BusResultsScreen />;
      case 'journey-details':
        return <JourneyDetailsScreen />;
      case 'journey-confirm':
        return <JourneyConfirmScreen />;
      case 'success':
        return <SuccessSummaryScreen />;
      case 'my-journeys':
        return <MyJourneysScreen />;
      case 'help':
        return <HelpScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'error-recovery':
        return <ErrorRecoveryScreen />;
      case 'language-preview':
        return <LanguagePreviewScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return <AppShell showBottomNav={BOTTOM_NAV_SCREENS.has(screen)}>{renderScreen()}</AppShell>;
}

export default function App() {
  return (
    <TravelProvider>
      <ScreenRouter />
    </TravelProvider>
  );
}
