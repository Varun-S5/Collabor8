import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { axiosInstance } from "../../lib/axios";
import { Link } from "react-router-dom";
import { Bell, Home, LogOut, MessageCircleIcon, NotepadText, User, Users, Search } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";

const Navbar = () => {
	const [query, setQuery] = useState("");
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();
  
	// Fetch notifications
	const { data: notifications } = useQuery({
	  queryKey: ["notifications"],
	  queryFn: async () => axiosInstance.get("/notifications"),
	  enabled: !!authUser,
	});
  
	// Fetch connection requests
	const { data: connectionRequests } = useQuery({
	  queryKey: ["connectionRequests"],
	  queryFn: async () => axiosInstance.get("/connections/requests"),
	  enabled: !!authUser,
	});
  
	const { disconnectSocket } = useAuthStore();
  
	const { mutate: logout } = useMutation({
	  mutationFn: async () => axiosInstance.post("/auth/logout"),
	  onSuccess: async () => {
		await queryClient.invalidateQueries({ queryKey: ["authUser"] });
		console.log("Calling disconnect socket...");
		await disconnectSocket();
		console.log("After disconnect socket.");
	  },
	});
  
	const unreadNotificationCount = notifications?.data?.filter((notif) => !notif.read).length;
	const unreadConnectionRequestsCount = connectionRequests?.data?.length;
  
	// Fetch users based on search query
	const {
		data: users = [],
		isFetching,
		error,
	  } = useQuery({
		queryKey: ["searchUsers", query],
		queryFn: async () => {
		  if (!query.trim()) return []; // Skip API call if query is empty
		  try {
			console.log("This is Navbar");
			const res = await axiosInstance.get(`/users/search?q=${query}`);
			console.log("API Response:", res.data); // Debugging
			return res.data || []; // Ensure an array is returned
		  } catch (err) {
			console.error("API Error:", err); // Debugging
			throw new Error("Failed to fetch users");
		  }
		},
		enabled: query.trim().length > 0, // Run only when query is not empty
	  });
	  
  
	return (
	  <nav className="bg-secondary shadow-md sticky top-0 z-10">
		<div className="max-w-7xl mx-auto px-4">
		  <div className="flex justify-between items-center py-3">
			<div className="flex items-center space-x-4">
			  <Link to="/">
				<img className="h-8 rounded" src="/small-logo.png" alt="LinkedIn" />
			  </Link>
			</div>
  
			{/* Search Bar (only visible if authenticated) */}
			{authUser && (
			  <div className="relative w-64 md:w-96">
				<input
				  type="text"
				  className="border p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
				  placeholder="Search users..."
				  value={query}
				  onChange={(e) => {
					setQuery(e.target.value);
					console.log("Search Query:", e.target.value); // Debugging
				  }}
				/>
				<Search className="absolute right-3 top-3 text-gray-400" size={18} />
  
				{/* Loading State */}
				{isFetching && <p className="text-sm text-gray-500 mt-1">Loading...</p>}
  
				{/* Error State */}
				{error && (
				  <p className="text-sm text-red-500 mt-1">Error: {error.message || "Failed to load users."}</p>
				)}
  
				{/* Search Results Dropdown */}
				{query.trim() && (
				  <ul className="absolute w-full bg-white border rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
					{users.length > 0 ? (
					  users.map((user) => (
						<Link to={`/profile/${user.username}`} key={user._id}>
						  <li className="p-2 flex items-center hover:bg-gray-100 cursor-pointer">
							<img
							  src={user.profilePicture || "/avatar.png"}
							  alt="profile"
							  className="w-8 h-8 rounded-full mr-2"
							/>
							<div>
							  <p className="font-semibold">{user.fullName}</p>
							  <p className="text-sm text-gray-500">@{user.username}</p>
							</div>
						  </li>
						</Link>
					  ))
					) : (
					  <li className="p-2 text-gray-500">No users found</li>
					)}
				  </ul>
				)}
			  </div>
			)}
  
			{/* Navbar Links */}
			<div className="flex items-center gap-2 md:gap-6">
			  {authUser ? (
				<>
				  <Link to={"/"} className="text-neutral flex flex-col items-center">
					<Home size={20} />
					<span className="text-xs hidden md:block">Home</span>
				  </Link>
				  <Link to="/network" className="text-neutral flex flex-col items-center relative">
					<Users size={20} />
					<span className="text-xs hidden md:block">My Network</span>
					{unreadConnectionRequestsCount > 0 && (
					  <span
						className="absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs 
						rounded-full size-3 md:size-4 flex items-center justify-center"
					  >
						{unreadConnectionRequestsCount}
					  </span>
					)}
				  </Link>
				  <Link to={`/events`} className="text-neutral flex flex-col items-center">
					<NotepadText size={20} />
					<span className="text-xs hidden md:block">Events</span>
				  </Link>
				  <Link to="/notifications" className="text-neutral flex flex-col items-center relative">
					<Bell size={20} />
					<span className="text-xs hidden md:block">Notifications</span>
					{unreadNotificationCount > 0 && (
					  <span
						className="absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs 
						rounded-full size-3 md:size-4 flex items-center justify-center"
					  >
						{unreadNotificationCount}
					  </span>
					)}
				  </Link>
				  <Link to={`/profile/${authUser.username}`} className="text-neutral flex flex-col items-center">
					<User size={20} />
					<span className="text-xs hidden md:block">Me</span>
				  </Link>
				  <Link to={`/chat`} className="text-neutral flex flex-col items-center">
					<MessageCircleIcon size={20} />
					<span className="text-xs hidden md:block">Chat</span>
				  </Link>
				  <button
					className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-800"
					onClick={() => logout()}
				  >
					<LogOut size={20} />
					<span className="hidden md:inline">Logout</span>
				  </button>
				</>
			  ) : (
				<>
				  <Link to="/login" className="btn btn-ghost">
					Sign In
				  </Link>
				  <Link to="/signup" className="btn btn-primary">
					Join now
				  </Link>
				</>
			  )}
			</div>
		  </div>
		</div>
	  </nav>
	);
  };
  
  export default Navbar;
  