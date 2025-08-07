import React, { useEffect } from 'react';
import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Provider } from 'react-redux';

// Redux
import { store } from '../store/store';
import { useAppSelector } from '../store/hooks';

// Components
import Login from '../pages/Login';
import Home from '../pages/Home';
import ProductsCatalog from '../pages/ProductsCatalog';
import ProductDetail from '../pages/ProductDetail';
import Favorites from '../pages/Favorites';
import Cart from '../pages/Cart';
import Search from '../pages/Search';
import PrivateRoute from '../components/PrivateRoute';


import '@ionic/react/css/core.css';

import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import '../theme/variables.css';

setupIonicReact();

const AppContent: React.FC = () => {
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);

  // Verificar autenticación simple basada en token
  const hasValidToken = token || localStorage.getItem('token');

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/login" component={Login} />
          <PrivateRoute exact path="/home" component={Home} />
          <PrivateRoute exact path="/products" component={ProductsCatalog} />
          <PrivateRoute exact path="/product/:id" component={ProductDetail} />
          <PrivateRoute exact path="/favorites" component={Favorites} />
          <PrivateRoute exact path="/cart" component={Cart} />
          <PrivateRoute exact path="/search" component={Search} />
          <Route exact path="/">
            <Redirect to={hasValidToken ? "/home" : "/login"} />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

const App: React.FC = () => (
  <Provider store={store}>
    <AppContent />
  </Provider>
);

export default App;