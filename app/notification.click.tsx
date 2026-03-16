import { Redirect } from 'expo-router';

export default function NotificationClickGate() {
  return <Redirect href={'/?fromNotification=true'} />;
}
