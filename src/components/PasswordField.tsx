// The one password field in the app.
//
// Moved out of app/onboarding/account.tsx by plan 21 step 3, which needed a second one on
// app/reset-password.tsx. `__tests__/credentialFields.test.ts` is what forced the move rather than
// a copy: it asserts that exactly one file in the tree contains `secureTextEntry`, precisely so a
// second screen cannot hand-roll a field missing one of the four attributes below. That test was
// written when the two copies were both inside the account screen, and it did its job the first
// time a third surface wanted one.
//
// What it carries, and why none of it is optional:
//
//  - `autoComplete` / `textContentType` are what let a password manager offer to **save** the
//    credential. Without them, a guest who converts walks away with an account whose password the
//    device never recorded, on a screen whose own copy warns that a guest list "can't be reached
//    again" (plan 28 step 10).
//  - The visibility toggle is the only way to check a password you cannot retrieve, which is the
//    same argument one step further on: the reset screen is where someone types a password they
//    have just been forced to invent.
import { TextInput } from 'react-native-paper';
import type { StyleProp, TextStyle } from 'react-native';

/**
 * Which password this is, which is the only thing that differs between the call sites.
 *
 * `'either'` — the account screen, where **one field serves both "Create account" and "Log in to
 * an existing account"**, so it cannot honestly claim to be either and the generic value is what
 * both managers accept.
 *
 * `'new'` — the reset screen, where it is unambiguously a new password. Saying so is what makes a
 * manager offer to *generate* one and to **update** the stored entry rather than adding a second,
 * which matters most on exactly the screen where the old password is already lost.
 */
export type PasswordPurpose = 'either' | 'new';

/**
 * The password field, drawn identically everywhere it appears.
 *
 * `purpose` is a required union rather than an optional boolean because `'either'` is a deliberate,
 * reasoned choice at the account screen rather than a default — a call site has to say which it
 * means, and neither value is the one you get by not thinking about it.
 */
export function PasswordField({
  value,
  onChangeText,
  visible,
  onToggleVisible,
  purpose,
  label = 'Password',
  style,
  onSubmitEditing,
}: {
  value: string;
  onChangeText: (next: string) => void;
  visible: boolean;
  onToggleVisible: () => void;
  purpose: PasswordPurpose;
  label?: string;
  style?: StyleProp<TextStyle>;
  onSubmitEditing?: () => void;
}) {
  return (
    <TextInput
      mode="outlined"
      label={label}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoComplete={purpose === 'new' ? 'new-password' : 'password'}
      textContentType={purpose === 'new' ? 'newPassword' : 'password'}
      style={style}
      onSubmitEditing={onSubmitEditing}
      returnKeyType={onSubmitEditing ? 'go' : undefined}
      right={
        <TextInput.Icon
          icon={visible ? 'eye-off' : 'eye'}
          onPress={onToggleVisible}
          // Icon-only, so it carries the words itself — and they name the *action*, not the state,
          // which is the distinction a screen reader has no other way to get.
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
        />
      }
    />
  );
}
