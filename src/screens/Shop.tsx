import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Alert,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FarmIcon } from '../components/FarmIcon';
import { FenceIcon } from '../components/shop-products/FenceIcon';
import { TractorIcon } from '../components/shop-products/TractorIcon';
import { ScarecrowIcon } from '../components/shop-products/ScarecrowIcon';
import { WindmillIcon } from '../components/shop-products/WindmillIcon';
import { ChickenIcon } from '../components/shop-products/ChickenIcon';
import { SheepIcon } from '../components/shop-products/SheepIcon';
import { CowIcon } from '../components/shop-products/CowIcon';
import { PostIcon } from '../components/shop-products/PostIcon';
import { PitchforkIcon } from '../components/shop-products/PitchforkIcon';
import { RakeIcon } from '../components/shop-products/RakeIcon';
import { ShovelIcon } from '../components/shop-products/ShovelIcon';
import { BackyardIcon } from '../components/shop-products/BackyardIcon';
import { HayIcon } from '../components/shop-products/HayIcon';
import { DuckIcon } from '../components/shop-products/DuckIcon';
import { Duck1Icon } from '../components/shop-products/Duck1Icon';
import { BlurView } from "@react-native-community/blur";

const TOTAL_EGGS_KEY = 'totalEggsCollected';
const COINS_KEY = 'totalCoins';
const PURCHASED_ITEMS_KEY = 'purchasedItems';
const XP_KEY = 'totalXP';

const EGG_TO_COIN_RATE = 10; // 10 eggs = 1 coin

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  requiredXP: number;
  IconComponent: React.ComponentType<any>;
};

const PRODUCTS: Product[] = [
  {
    id: 'fence',
    name: 'Farm Fence',
    description: 'Protects your farm',
    price: 40,
    requiredXP: 0,
    IconComponent: FenceIcon,
  },
  {
    id: 'post',
    name: 'Fence Post',
    description: 'Decorative fence post',
    price: 25,
    requiredXP: 10,
    IconComponent: PostIcon,
  },
  {
    id: 'hay',
    name: 'Hay Bale',
    description: 'Feed for animals',
    price: 20,
    requiredXP: 20,
    IconComponent: HayIcon,
  },
  {
    id: 'chicken',
    name: 'Chicken',
    description: 'Another chicken for your farm',
    price: 60,
    requiredXP: 30,
    IconComponent: ChickenIcon,
  },
  {
    id: 'duck',
    name: 'Duck',
    description: 'Add a duck to your farm',
    price: 55,
    requiredXP: 40,
    IconComponent: DuckIcon,
  },
  {
    id: 'duck1',
    name: 'Duck (can fly)',
    description: 'A duck that can fly',
    price: 55,
    requiredXP: 50,
    IconComponent: Duck1Icon,
  },
  {
    id: 'sheep',
    name: 'Sheep',
    description: 'Add a sheep to your farm',
    price: 70,
    requiredXP: 60,
    IconComponent: SheepIcon,
  },
  {
    id: 'cow',
    name: 'Cow',
    description: 'Add a cow to your farm',
    price: 90,
    requiredXP: 70,
    IconComponent: CowIcon,
  },
  {
    id: 'pitchfork',
    name: 'Pitchfork',
    description: 'Farm tool',
    price: 35,
    requiredXP: 80,
    IconComponent: PitchforkIcon,
  },
  {
    id: 'rake',
    name: 'Rake',
    description: 'Farm tool',
    price: 30,
    requiredXP: 90,
    IconComponent: RakeIcon,
  },
  {
    id: 'shovel',
    name: 'Shovel',
    description: 'Farm tool',
    price: 35,
    requiredXP: 100,
    IconComponent: ShovelIcon,
  },
  {
    id: 'backyard',
    name: 'Backyard',
    description: 'Expand your farm area',
    price: 120,
    requiredXP: 110,
    IconComponent: BackyardIcon,
  },
  {
    id: 'scarecrow',
    name: 'Scarecrow',
    description: 'Keeps birds away',
    price: 50,
    requiredXP: 120,
    IconComponent: ScarecrowIcon,
  },
  {
    id: 'windmill',
    name: 'Windmill',
    description: 'Decorative windmill',
    price: 80,
    requiredXP: 130,
    IconComponent: WindmillIcon,
  },
  {
    id: 'tractor',
    name: 'Tractor',
    description: 'Helps with farm work',
    price: 100,
    requiredXP: 150,
    IconComponent: TractorIcon,
  },
];

type Props = {
  navigation: any;
};

const PRODUCT_TO_FARM_ID_MAP: { [key: string]: string } = {
  'fence': 'fence',
  'post': 'post',
  'hay': 'hay',
  'chicken': 'chicken',
  'duck': 'duck',
  'duck1': 'duck-1',
  'sheep': 'sheep',
  'cow': 'cow',
  'pitchfork': 'pitchfork',
  'rake': 'rake',
  'shovel': 'shovel',
  'backyard': 'backyard',
  'scarecrow': 'scarecrow',
  'windmill': 'windmill',
  'tractor': 'tractor',
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ShopScreen({ navigation }: Props) {
  const [totalEggs, setTotalEggs] = useState(0);
  const [coins, setCoins] = useState(0);
  const [xp, setXP] = useState(0);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);

  // Load data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      const loadData = async () => {
        try {
          const [eggsData, coinsData, xpData, itemsData] = await Promise.all([
            AsyncStorage.getItem(TOTAL_EGGS_KEY),
            AsyncStorage.getItem(COINS_KEY),
            AsyncStorage.getItem(XP_KEY),
            AsyncStorage.getItem(PURCHASED_ITEMS_KEY),
          ]);

          if (eggsData !== null) {
            setTotalEggs(parseInt(eggsData, 10));
          } else {
            // Initialize with default eggs if not set
            setTotalEggs(0);
            await AsyncStorage.setItem(TOTAL_EGGS_KEY, '0');
          }
          if (coinsData !== null) {
            setCoins(parseInt(coinsData, 10));
          } else {
            // Initialize with default coins if not set
            setCoins(30);
            await AsyncStorage.setItem(COINS_KEY, '30');
          }
          if (xpData !== null) {
            setXP(parseInt(xpData, 10));
          } else {
            // Initialize with default XP if not set
            setXP(0);
            await AsyncStorage.setItem(XP_KEY, '0');
          }
          if (itemsData !== null) {
            setPurchasedItems(JSON.parse(itemsData));
          }
        } catch (error) {
          console.error('Error loading shop data:', error);
        }
      };
      loadData();
    }, [])
  );

  const exchangeEggsForCoins = async () => {
    if (totalEggs < EGG_TO_COIN_RATE) {
      Alert.alert(
        'Not Enough Eggs',
        `You need at least ${EGG_TO_COIN_RATE} eggs to exchange for 1 coin!`
      );
      return;
    }

    const coinsToAdd = Math.floor(totalEggs / EGG_TO_COIN_RATE);
    const remainingEggs = totalEggs % EGG_TO_COIN_RATE;
    const newCoins = coins + coinsToAdd;

    try {
      // Update coins
      await AsyncStorage.setItem(COINS_KEY, newCoins.toString());
      setCoins(newCoins);

      // Update eggs (keep remainder)
      await AsyncStorage.setItem(TOTAL_EGGS_KEY, remainingEggs.toString());
      setTotalEggs(remainingEggs);

      const eggsExchanged = totalEggs - remainingEggs;
      Alert.alert(
        'Exchange Successful!',
        `You exchanged ${eggsExchanged} eggs for ${coinsToAdd} coin${coinsToAdd !== 1 ? 's' : ''}!${remainingEggs > 0 ? `\n${remainingEggs} egg${remainingEggs !== 1 ? 's' : ''} remaining.` : ''}`
      );
    } catch (error) {
      console.error('Error exchanging eggs:', error);
      Alert.alert('Error', 'Failed to exchange eggs. Please try again.');
    }
  };

  const buyProduct = async (product: Product) => {
    if (purchasedItems.includes(product.id)) {
      Alert.alert('Already Owned', 'You already own this item!');
      return;
    }

    if (xp < product.requiredXP) {
      Alert.alert(
        'Not Enough XP',
        `You need ${product.requiredXP} XP to unlock ${product.name}. You have ${xp} XP.`
      );
      return;
    }

    if (coins < product.price) {
      Alert.alert(
        'Not Enough Coins',
        `You need ${product.price} coins to buy ${product.name}. You have ${coins} coins.`
      );
      return;
    }

    try {
      const newCoins = coins - product.price;
      const newPurchasedItems = [...purchasedItems, product.id];

      await Promise.all([
        AsyncStorage.setItem(COINS_KEY, newCoins.toString()),
        AsyncStorage.setItem(PURCHASED_ITEMS_KEY, JSON.stringify(newPurchasedItems)),
      ]);

      setCoins(newCoins);
      setPurchasedItems(newPurchasedItems);

      Alert.alert('Purchase Successful!', `You bought ${product.name}!`);
    } catch (error) {
      console.error('Error buying product:', error);
      Alert.alert('Error', 'Failed to buy product. Please try again.');
    }
  };

  return (
    <ImageBackground
      source={require('@assets/images/bg.png')}
      style={styles.container}
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <View style={styles.statsContainer}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>XP</Text>
                <Text style={styles.statValue}>{xp}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Coins</Text>
                <View style={styles.statValueContainer}>
                  <Image
                    source={require('@assets/images/coin.png')}
                    style={styles.coinImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.statValue}>{coins}</Text>
                </View>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Eggs</Text>
                <Text style={styles.statValue}>{totalEggs}</Text>
              </View>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.title}>Shop</Text>

            {/* Farm Icon Display */}
            <View style={styles.farmDisplayContainer}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <FarmIcon
                width={SCREEN_WIDTH * 0.9}
                visibleIds={purchasedItems.map(id => PRODUCT_TO_FARM_ID_MAP[id]).filter(Boolean)}
              /> 
            </View>

            {/* Exchange Section */}
            <View style={styles.exchangeSection}>
              <BlurView
                blurType="light"
                blurAmount={2}
                reducedTransparencyFallbackColor="white"
                style={styles.absolute}
              />
              <Text style={styles.sectionTitle}>Exchange Eggs</Text>
              <Text style={styles.exchangeText}>
                Exchange your eggs for coins!
              </Text>
              <View style={styles.exchangeTextContainer}>
                <Text style={styles.exchangeText}>
                  Rate:{' '}
                </Text>
                <Image
                  source={require('@assets/images/egg.png')}
                  style={styles.exchangeEggImage}
                  resizeMode="contain"
                />
                <Text style={styles.exchangeText}>
                  {' '}x {EGG_TO_COIN_RATE} = 1{' '}
                </Text>
                <Image
                  source={require('@assets/images/coin.png')}
                  style={styles.exchangeCoinImage}
                  resizeMode="contain"
                />
              </View>
              <TouchableOpacity
                style={[
                  styles.exchangeButton,
                  (totalEggs < EGG_TO_COIN_RATE) && styles.disabledButton,
                ]}
                onPress={exchangeEggsForCoins}
                disabled={totalEggs < EGG_TO_COIN_RATE}
              >
                <Text style={styles.exchangeButtonText}>
                  Exchange {totalEggs} Eggs for {Math.floor(totalEggs / EGG_TO_COIN_RATE)} Coin{Math.floor(totalEggs / EGG_TO_COIN_RATE) !== 1 ? 's' : ''}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Products Section */}
            <Text style={styles.sectionTitle}>Farm Products</Text>
            {PRODUCTS.map((product) => {
              const isOwned = purchasedItems.includes(product.id);
              const canAfford = coins >= product.price;
              const hasEnoughXP = xp >= product.requiredXP;
              const isLocked = !hasEnoughXP && !isOwned;
              const IconComponent = product.IconComponent;

              return (
                <View 
                  key={product.id} 
                  style={[
                    styles.productCard,
                    isLocked && styles.lockedCard
                  ]}
                >
                  <View style={[styles.iconContainer, isLocked && styles.lockedIcon]}>
                    <IconComponent />
                  </View>
                  <Text style={[styles.productName, isLocked && styles.lockedText]}>{product.name}</Text>
                  <Text style={[styles.productDescription, isLocked && styles.lockedText]}>
                    {product.description}
                  </Text>
                  <View style={styles.productPriceContainer}>
                    <Text style={[styles.productPrice, isLocked && styles.lockedText]}>{product.price}</Text>
                    <Image
                      source={require('@assets/images/coin.png')}
                      style={styles.productCoinImage}
                      resizeMode="contain"
                    />
                  </View>
                  {!isOwned && product.requiredXP > 0 && (
                    <Text style={[styles.xpRequirement, !hasEnoughXP && styles.lockedXP]}>
                      Requires {product.requiredXP} XP {!hasEnoughXP && `(You have ${xp})`}
                    </Text>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.buyButton,
                      isOwned && styles.ownedButton,
                      (!canAfford || !hasEnoughXP) && !isOwned && styles.cannotAffordButton,
                      isLocked && styles.lockedButton,
                    ]}
                    onPress={() => buyProduct(product)}
                    disabled={isOwned || !canAfford || !hasEnoughXP}
                  >
                    <Text style={styles.buyButtonText}>
                      {isOwned ? 'Owned ✓' : !hasEnoughXP ? `Need ${product.requiredXP} XP` : canAfford ? 'Buy' : 'Not Enough Coins'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 20,
    paddingBottom: 40,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#fff',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  statLabel: {
    fontFamily: 'Fredoka',
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  statValue: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#ffcc00',
    fontWeight: 'bold',
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  coinImage: {
    width: 20,
    height: 20,
  },
  content: {
    paddingBottom: 20,
  },
  title: {
    fontFamily: 'Fredoka',
    fontSize: 42,
    textAlign: 'center',
    color: '#fff',
    marginBottom: 30,
  },

  absolute: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  exchangeSection: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',

    overflow: 'hidden',
    position: 'relative'
  },
  sectionTitle: {
    fontFamily: 'Fredoka',
    fontSize: 24,
    color: '#ffcc00',
    marginBottom: 12,
    textAlign: 'center',
  },
  exchangeTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  exchangeText: {
    fontFamily: 'Fredoka',
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  exchangeEggImage: {
    width: 40,
    height: 40,
  },
  exchangeCoinImage: {
    width: 40,
    height: 40,
    marginLeft: 4,
  },
  exchangeButton: {
    backgroundColor: '#ffcc00',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 20,
    minWidth: 200,
    alignItems: 'center',
    position: 'relative',
    minHeight: 70,
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: 'rgba(100,100,100,0.6)',
    opacity: 0.7,
  },
  exchangeButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#000',
    fontWeight: 'bold',
    paddingLeft: 10,
  },
  productCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  productName: {
    fontFamily: 'Fredoka',
    fontSize: 20,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 6,
    textAlign: 'center',
  },
  productDescription: {
    fontFamily: 'Fredoka',
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  productPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    gap: 6,
  },
  productPrice: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#ffcc00',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  productCoinImage: {
    width: 20,
    height: 20,
  },
  xpRequirement: {
    fontFamily: 'Fredoka',
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
    textAlign: 'center',
  },
  lockedCard: {
    // opacity: 0.6,
    backgroundColor: '#f5f5f5',
  },
  lockedIcon: {
    // opacity: 0.5,
  },
  lockedText: {
    // color: '#999',
  },
  lockedXP: {
    color: '#ff6b6b',
    fontWeight: 'bold',
  },
  lockedButton: {
    backgroundColor: '#ccc',
  },
  buyButton: {
    backgroundColor: '#ffcc00',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '100%',
    position: 'relative',
    minHeight: 60,
    justifyContent: 'center',
  },
  ownedButton: {
    backgroundColor: '#4caf50',
  },
  cannotAffordButton: {
    backgroundColor: 'rgba(100,100,100,0.6)',
    opacity: 0.7,
  },
  buyButtonText: {
    fontFamily: 'Fredoka',
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
    paddingLeft: 10,
  },
  farmDisplayContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
    position: 'relative'
  },
});
