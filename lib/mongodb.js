import mongoose from 'mongoose';

const cached = (global.__mongooseConnection ??= { promise: null });

export const connectdb = () => {
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.URL)
      .then((m) => {
        console.log('Connected!')
        return m
      })
      .catch((err) => {
        cached.promise = null;
        throw err
      })
  }
  return cached.promise
}
