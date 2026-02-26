import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';

// Services
class ApiService {
  static const String baseUrl = 'http://localhost:5000/api';
  late Dio dio;

  ApiService() {
    dio = Dio();
    _setupInterceptors();
  }

  void _setupInterceptors() {
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          SharedPreferences prefs = await SharedPreferences.getInstance();
          String? token = prefs.getString('token');
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          return handler.next(options);
        },
        onError: (error, handler) {
          if (error.response?.statusCode == 401) {
            // Handle logout
          }
          return handler.next(error);
        },
      ),
    );
  }

  // Authentication
  Future<Response> login(String email, String password) async {
    try {
      return await dio.post(
        '$baseUrl/auth/login',
        data: {'email': email, 'password': password},
      );
    } catch (e) {
      rethrow;
    }
  }

  // Vehicle Data
  Future<Response> getVehicleByRegistration(String registrationNumber) async {
    try {
      return await dio.get(
        '$baseUrl/vehicles/$registrationNumber',
      );
    } catch (e) {
      rethrow;
    }
  }

  // Challans
  Future<Response> createChallan({
    required String registrationNumber,
    required String violationType,
    required double gpsLatitude,
    required double gpsLongitude,
    required String locationAddress,
    String? documentImage,
    String? documentType,
  }) async {
    try {
      return await dio.post(
        '$baseUrl/challans',
        data: {
          'registrationNumber': registrationNumber,
          'violationType': violationType,
          'gpsLatitude': gpsLatitude,
          'gpsLongitude': gpsLongitude,
          'locationAddress': locationAddress,
          'documentImage': documentImage,
          'documentType': documentType,
        },
      );
    } catch (e) {
      rethrow;
    }
  }

  // Payments
  Future<Response> initiatePayment({
    required String challanId,
    required String paymentMethod,
    String? upiId,
  }) async {
    try {
      return await dio.post(
        '$baseUrl/payments/initiate',
        data: {
          'challanId': challanId,
          'paymentMethod': paymentMethod,
          'upiId': upiId,
        },
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> confirmPayment({
    required String challanId,
    required String transactionId,
    required String paymentMethod,
  }) async {
    try {
      return await dio.post(
        '$baseUrl/payments/confirm',
        data: {
          'challanId': challanId,
          'transactionId': transactionId,
          'paymentMethod': paymentMethod,
        },
      );
    } catch (e) {
      rethrow;
    }
  }
}

// Auth Provider
class AuthProvider extends ChangeNotifier {
  final ApiService apiService;
  String? _token;
  Map<String, dynamic>? _user;

  AuthProvider(this.apiService);

  String? get token => _token;
  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _token != null;

  Future<void> login(String email, String password) async {
    try {
      final response = await apiService.login(email, password);
      _token = response.data['token'];
      _user = response.data['user'];

      SharedPreferences prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', _token!);

      notifyListeners();
    } catch (e) {
      rethrow;
    }
  }

  Future<void> logout() async {
    _token = null;
    _user = null;

    SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');

    notifyListeners();
  }
}

// Vehicle Provider
class VehicleProvider extends ChangeNotifier {
  final ApiService apiService;
  Map<String, dynamic>? _currentVehicle;
  bool _isLoading = false;

  VehicleProvider(this.apiService);

  Map<String, dynamic>? get currentVehicle => _currentVehicle;
  bool get isLoading => _isLoading;

  Future<void> fetchVehicleByRegistration(String registrationNumber) async {
    try {
      _isLoading = true;
      notifyListeners();

      final response = await apiService.getVehicleByRegistration(registrationNumber);
      _currentVehicle = response.data['vehicle'];

      notifyListeners();
    } catch (e) {
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}

// Challan Provider
class ChallanProvider extends ChangeNotifier {
  final ApiService apiService;
  Map<String, dynamic>? _createdChallan;
  bool _isLoading = false;

  ChallanProvider(this.apiService);

  Map<String, dynamic>? get createdChallan => _createdChallan;
  bool get isLoading => _isLoading;

  Future<void> createChallan({
    required String registrationNumber,
    required String violationType,
    required double gpsLatitude,
    required double gpsLongitude,
    required String locationAddress,
    String? documentImage,
    String? documentType,
  }) async {
    try {
      _isLoading = true;
      notifyListeners();

      final response = await apiService.createChallan(
        registrationNumber: registrationNumber,
        violationType: violationType,
        gpsLatitude: gpsLatitude,
        gpsLongitude: gpsLongitude,
        locationAddress: locationAddress,
        documentImage: documentImage,
        documentType: documentType,
      );

      _createdChallan = response.data['challan'];

      notifyListeners();
    } catch (e) {
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
