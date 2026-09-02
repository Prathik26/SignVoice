while True:
    try:
        num_cities=int(input("Enter the number of cities: "))
        print(f"Enter {num_cities} name of cities : ")
    except ValueError:
        print("Please enter a valid integer for the number of cities.")
        continue
    name_of_cities=[]
    for i in range(num_cities):
        name_of_city=input(f"Enter name of city {i+1}: ")
        name_of_cities.append(name_of_city)
    try:
        distance_matrix=[]
        print(f"Enter the distance matrix for {num_cities} cities (row by row): ")
        for i in range(num_cities):
            row=input(f"Enter distances from city {name_of_cities[i]} to other cities (space-separated): ")
            distances=list(map(int, row.split()))
            if len(distances) != num_cities:
                raise ValueError("Number of distances entered does not match the number of cities.")
            distance_matrix.append(distances)
    except ValueError as e:
        print(f"Error: {e}. Please enter the distances again.")
        continue



