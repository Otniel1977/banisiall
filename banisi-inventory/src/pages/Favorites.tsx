import React from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonButtons,
  IonBackButton,
  IonImg,
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  IonLabel,
  IonItem,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonList,
} from '@ionic/react';
import {
  heart,
  eyeOutline,
  cartOutline,
  trashOutline,
  heartDislikeOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  removeFromFavorites,
  Product,
} from '../store/slices/productsSlice';

const Favorites: React.FC = () => {
  const history = useHistory();
  const dispatch = useAppDispatch();

  const { favorites } = useAppSelector((state) => state.products);

  const handleRemoveFavorite = (productId: number) => {
    dispatch(removeFromFavorites(productId));
  };

  const handleViewProduct = (productId: number) => {
    history.push(`/product/${productId}`);
  };

  const getMinPrice = (product: Product) => {
    if (!product.productSuppliers || product.productSuppliers.length === 0) {
      return 0;
    }
    return Math.min(...product.productSuppliers.map(p => p.price));
  };

  const getAvailableStock = (product: Product) => {
    if (!product.productSuppliers || product.productSuppliers.length === 0) {
      return 0;
    }
    return product.productSuppliers.reduce((total, p) => total + p.stock, 0);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="danger">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/products" />
          </IonButtons>
          <IonTitle>
            <IonIcon icon={heart} style={{ marginRight: '0.5rem' }} />
            Productos Favoritos
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {favorites.length === 0 ? (
          /* Estado vacío */
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem 2rem',
            color: 'var(--ion-color-medium)'
          }}>
            <IonIcon 
              icon={heartDislikeOutline} 
              style={{ 
                fontSize: '6rem', 
                marginBottom: '2rem',
                color: 'var(--ion-color-light)'
              }} 
            />
            <h2>No tienes favoritos</h2>
            <p>
              Los productos que marques como favoritos aparecerán aquí.
              <br />
              ¡Explora el catálogo y guarda tus productos deseados!
            </p>
            <IonButton 
              fill="clear" 
              onClick={() => history.push('/products')}
              style={{ marginTop: '1rem' }}
            >
              Explorar Productos
            </IonButton>
          </div>
        ) : (
          /* Lista de favoritos */
          <div>
            {/* Header con información */}
            <div style={{ 
              background: 'var(--ion-color-danger)',
              color: 'white',
              padding: '1rem',
              textAlign: 'center'
            }}>
              <h3 style={{ margin: 0 }}>
                {favorites.length} producto{favorites.length !== 1 ? 's' : ''} en favoritos
              </h3>
              <p style={{ margin: '0.5rem 0 0 0', opacity: 0.8 }}>
                Desliza para eliminar o toca para ver detalles
              </p>
            </div>

            {/* Vista en tarjetas para pantallas grandes */}
            <div className="ion-hide-md-down">
              <IonGrid>
                <IonRow>
                  {favorites.map((product) => {
                    const minPrice = getMinPrice(product);
                    const stock = getAvailableStock(product);

                    return (
                      <IonCol size="12" sizeMd="6" sizeLg="4" key={product.id}>
                        <IonCard>
                          <div style={{ position: 'relative' }}>
                            <IonImg
                              src={product.imageUrl || 'https://via.placeholder.com/300x200?text=Sin+Imagen'}
                              alt={product.name}
                              style={{ height: '200px', objectFit: 'cover' }}
                            />
                            
                            {/* Botón de eliminar */}
                            <IonButton
                              fill="solid"
                              color="danger"
                              size="small"
                              style={{
                                position: 'absolute',
                                top: '8px',
                                right: '8px',
                                '--border-radius': '50%',
                              }}
                              onClick={() => handleRemoveFavorite(product.id)}
                            >
                              <IonIcon icon={trashOutline} />
                            </IonButton>

                            {/* Badge de stock */}
                            <IonChip
                              color={stock > 10 ? 'success' : stock > 0 ? 'warning' : 'danger'}
                              style={{
                                position: 'absolute',
                                bottom: '8px',
                                left: '8px',
                              }}
                            >
                              <IonLabel>{stock} disponibles</IonLabel>
                            </IonChip>
                          </div>

                          <IonCardHeader>
                            <IonCardTitle style={{ fontSize: '1.1rem' }}>
                              {product.name}
                            </IonCardTitle>
                          </IonCardHeader>

                          <IonCardContent>
                            <p style={{ 
                              color: 'var(--ion-color-medium)',
                              fontSize: '0.9rem',
                              marginBottom: '1rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                            }}>
                              {product.description}
                            </p>

                            <div style={{ 
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: '1rem'
                            }}>
                              <div>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ion-color-medium)' }}>
                                  Desde
                                </p>
                                <h3 style={{ margin: 0, color: 'var(--ion-color-primary)' }}>
                                  ${minPrice.toFixed(2)}
                                </h3>
                              </div>
                              
                              <IonChip color="secondary">
                                <IonLabel>{product.category}</IonLabel>
                              </IonChip>
                            </div>

                            <IonButton
                              expand="block"
                              fill="outline"
                              size="small"
                              onClick={() => handleViewProduct(product.id)}
                            >
                              <IonIcon icon={eyeOutline} slot="start" />
                              Ver Detalle
                            </IonButton>
                          </IonCardContent>
                        </IonCard>
                      </IonCol>
                    );
                  })}
                </IonRow>
              </IonGrid>
            </div>

            {/* Vista en lista para móviles */}
            <div className="ion-hide-md-up">
              <IonList>
                {favorites.map((product) => {
                  const minPrice = getMinPrice(product);
                  const stock = getAvailableStock(product);

                  return (
                    <IonItemSliding key={product.id}>
                      <IonItem 
                        button 
                        onClick={() => handleViewProduct(product.id)}
                      >
                        <IonImg
                          src={product.imageUrl || 'https://via.placeholder.com/80x80?text=Sin+Imagen'}
                          alt={product.name}
                          style={{ 
                            width: '80px', 
                            height: '80px', 
                            objectFit: 'cover',
                            borderRadius: '8px',
                            marginRight: '1rem'
                          }}
                        />
                        
                        <IonLabel>
                          <h2>{product.name}</h2>
                          <p style={{ 
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}>
                            {product.description}
                          </p>
                          
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginTop: '0.5rem'
                          }}>
                            <h3 style={{ 
                              margin: 0, 
                              color: 'var(--ion-color-primary)' 
                            }}>
                              Desde ${minPrice.toFixed(2)}
                            </h3>
                            
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <IonChip 
                                color={stock > 10 ? 'success' : stock > 0 ? 'warning' : 'danger'}
                                size="small"
                              >
                                <IonLabel>{stock} disp.</IonLabel>
                              </IonChip>
                              
                              <IonChip color="secondary" size="small">
                                <IonLabel>{product.category}</IonLabel>
                              </IonChip>
                            </div>
                          </div>
                        </IonLabel>

                        <IonIcon 
                          icon={eyeOutline} 
                          slot="end" 
                          color="medium"
                        />
                      </IonItem>

                      <IonItemOptions side="end">
                        <IonItemOption 
                          color="primary"
                          onClick={() => handleViewProduct(product.id)}
                        >
                          <IonIcon icon={eyeOutline} />
                        </IonItemOption>
                        
                        <IonItemOption 
                          color="danger"
                          onClick={() => handleRemoveFavorite(product.id)}
                        >
                          <IonIcon icon={trashOutline} />
                        </IonItemOption>
                      </IonItemOptions>
                    </IonItemSliding>
                  );
                })}
              </IonList>
            </div>

            {/* Botón para continuar comprando */}
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <IonButton 
                fill="outline" 
                size="large"
                onClick={() => history.push('/products')}
              >
                <IonIcon icon={cartOutline} slot="start" />
                Continuar Comprando
              </IonButton>
            </div>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Favorites;