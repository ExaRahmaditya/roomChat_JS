import RegisterForm from '../components/auth/RegisterForm';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[#0f172a] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-green-600/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center z-10">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-blue-500 shadow-xl mb-8">
          <MessageSquare className="w-8 h-8 text-white" />
        </div>
        <RegisterForm />
        <p className="mt-8 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-green-400 hover:text-green-300 transition-colors">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
