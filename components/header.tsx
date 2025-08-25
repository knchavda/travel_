import { Entypo, Feather } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Language {
  id: string;
  name: string;
  code: string;
  country: string;
  flag: string;
}

interface HeaderProps {
  onMenuPress: () => void;
  languages: Language[];
  onLanguageChange: (langCode: string) => void;
}

const countryCodeToEmoji = (countryCode: string): string => {
  if (!countryCode || countryCode.length !== 2) return '🏳️';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
};

const Header = ({ onMenuPress, languages, onLanguageChange }: HeaderProps) => {
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);

  useEffect(() => {
    if (languages.length > 0 && !selectedLanguage) {
      setSelectedLanguage(languages[0]);
    }
  }, [languages]);

  const handleLanguageSelect = (language: Language) => {
    setSelectedLanguage(language);
    setDropdownVisible(false);
    onLanguageChange(language.code);
  };

  if (!selectedLanguage) {
    return (
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={onMenuPress}>
          <Feather name="menu" size={28} color="white" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={onMenuPress}>
        <Feather name="menu" size={28} color="white" />
      </TouchableOpacity>

      <View>
        <TouchableOpacity
          style={styles.languageSelector}
          onPress={() => setDropdownVisible(!isDropdownVisible)}
        >
          <Text style={styles.flagText}>{countryCodeToEmoji(selectedLanguage.flag)}</Text>
          <Text style={styles.languageText}>{selectedLanguage.name.toUpperCase()}</Text>
          <Entypo name="chevron-down" size={20} color="white" />
        </TouchableOpacity>

        {isDropdownVisible && (
          <View style={styles.dropdown}>
            <FlatList
              data={languages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => handleLanguageSelect(item)}
                >
                  <Text style={styles.flagText}>{countryCodeToEmoji(item.flag)}</Text>
                  <Text style={styles.dropdownText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginTop: 30,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#0D276B',
    width: '100%',
    height: 60,
    zIndex: 10,
  },
  languageSelector: { flexDirection: 'row', alignItems: 'center' },
  flagText: { fontSize: 22, marginRight: 8 },
  languageText: { color: 'white', fontWeight: 'bold', marginRight: 5 },
  dropdown: {
    position: 'absolute',
    top: '120%',
    right: 0,
    backgroundColor: 'white',
    borderRadius: 8,
    width: 160,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownText: { color: '#333', fontWeight: '500' },
});

export default Header;