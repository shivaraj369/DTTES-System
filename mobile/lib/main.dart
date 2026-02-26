import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'services/providers.dart';
import 'screens/login_screen.dart';
import 'screens/number_plate_scanner.dart';
import 'screens/challan_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final apiService = ApiService();

    return MultiProvider(
      providers: [
        Provider<ApiService>(create: (_) => apiService),
        ChangeNotifierProvider(create: (_) => AuthProvider(apiService)),
        ChangeNotifierProvider(create: (_) => VehicleProvider(apiService)),
        ChangeNotifierProvider(create: (_) => ChallanProvider(apiService)),
      ],
      child: MaterialApp(
        title: 'DTTES',
        theme: ThemeData(
          primarySwatch: Colors.blue,
          useMaterial3: true,
        ),
        home: const LoginScreen(),
        routes: {
          '/scanner': (context) => const NumberPlateScanner(),
          '/challan': (context) => const ChallanScreen(),
        },
      ),
    );
  }
}
