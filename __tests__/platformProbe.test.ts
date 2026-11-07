import { Platform } from 'react-native';
import { colors, depth } from '@/theme/colors';
it('probe', () => {
  console.log('OS=', Platform.OS);
  console.log('native=', JSON.stringify(depth(colors.shadows.md)));
  const d = Object.getOwnPropertyDescriptor(Platform, 'OS');
  console.log('descriptor=', JSON.stringify(d && { get: !!d.get, writable: d.writable, configurable: d.configurable }));
});
